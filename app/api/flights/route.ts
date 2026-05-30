import { normalizeFlights } from '@/lib/api/opensky'
import type { Flight } from '@/lib/types/flight'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface CacheEntry {
	data: Flight[]
	timestamp: number
}

// Per-bbox cache — keyed by rounded bbox string, persists per warm serverless instance
const cacheMap = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 9000

function getAuthHeader(): string | null {
	const user = process.env.OPENSKY_USERNAME
	const pass = process.env.OPENSKY_PASSWORD
	if (!user || !pass) return null
	return 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
}

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url)

	// Round bbox to 1 dp to reduce key variation from float drift
	const round = (s: string | null) => s != null ? Math.round(parseFloat(s) * 10) / 10 : null
	const lamin = round(searchParams.get('lamin'))
	const lamax = round(searchParams.get('lamax'))
	const lomin = round(searchParams.get('lomin'))
	const lomax = round(searchParams.get('lomax'))

	const hasBbox = lamin != null && lamax != null && lomin != null && lomax != null
	const cacheKey = hasBbox ? `${lamin},${lamax},${lomin},${lomax}` : 'global'

	const cached = cacheMap.get(cacheKey)
	if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
		return Response.json(cached.data)
	}

	try {
		const headers: Record<string, string> = {}
		const auth = getAuthHeader()
		if (auth) headers['Authorization'] = auth

		const url = new URL('https://opensky-network.org/api/states/all')
		if (hasBbox) {
			url.searchParams.set('lamin', lamin!.toString())
			url.searchParams.set('lamax', lamax!.toString())
			url.searchParams.set('lomin', lomin!.toString())
			url.searchParams.set('lomax', lomax!.toString())
		}

		const res = await fetch(url.toString(), { headers, cache: 'no-store' })
		if (!res.ok) throw new Error(`OpenSky ${res.status}: ${res.statusText}`)

		const raw = await res.json()
		const flights = normalizeFlights(raw)
		cacheMap.set(cacheKey, { data: flights, timestamp: Date.now() })
		return Response.json(flights)
	} catch (err) {
		const stale = cacheMap.get(cacheKey)
		if (stale) return Response.json(stale.data)
		console.error('OpenSky fetch failed:', err)
		return Response.json({ error: 'Failed to fetch flights' }, { status: 503 })
	}
}
