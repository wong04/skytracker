import { normalizeTrack } from '@/lib/api/opensky'
import type { FlightTrack } from '@/lib/types/flight'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface CacheEntry {
	data: FlightTrack
	timestamp: number
}

const trackCache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 5 * 60 * 1000  // 5 minutes — completed tracks don't change

function getAuthHeader(): string | null {
	const user = process.env.OPENSKY_USERNAME
	const pass = process.env.OPENSKY_PASSWORD
	if (!user || !pass) return null
	return 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
}

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url)
	const icao24 = searchParams.get('icao24')

	if (!icao24) {
		return Response.json({ error: 'icao24 parameter required' }, { status: 400 })
	}

	const cached = trackCache.get(icao24)
	if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
		return Response.json(cached.data)
	}

	try {
		const headers: Record<string, string> = {}
		const auth = getAuthHeader()
		if (auth) headers['Authorization'] = auth

		const now = Math.floor(Date.now() / 1000)
		const url = `https://opensky-network.org/api/tracks/all?icao24=${encodeURIComponent(icao24)}&time=${now}`

		const res = await fetch(url, { headers, cache: 'no-store' })

		if (!res.ok) {
			throw new Error(`OpenSky ${res.status}: ${res.statusText}`)
		}

		const raw = await res.json()
		const track = normalizeTrack(raw)
		trackCache.set(icao24, { data: track, timestamp: Date.now() })
		return Response.json(track)
	} catch (err) {
		const stale = trackCache.get(icao24)
		if (stale) return Response.json(stale.data)
		console.error('Track fetch failed:', err)
		return Response.json({ error: 'Failed to fetch track' }, { status: 503 })
	}
}
