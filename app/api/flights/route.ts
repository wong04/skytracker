import { normalizeFlights } from '@/lib/api/opensky'

export const runtime = 'edge'
export const dynamic = 'force-dynamic'

function getAuthHeader(): string | null {
	const user = process.env.OPENSKY_USERNAME
	const pass = process.env.OPENSKY_PASSWORD
	if (!user || !pass) return null
	return 'Basic ' + btoa(`${user}:${pass}`)
}

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url)

	const round = (s: string | null) => s != null ? Math.round(parseFloat(s) * 10) / 10 : null
	const lamin = round(searchParams.get('lamin'))
	const lamax = round(searchParams.get('lamax'))
	const lomin = round(searchParams.get('lomin'))
	const lomax = round(searchParams.get('lomax'))

	const hasBbox = lamin != null && lamax != null && lomin != null && lomax != null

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

	try {
		const res = await fetch(url.toString(), { headers })
		if (!res.ok) throw new Error(`OpenSky ${res.status}: ${res.statusText}`)
		const flights = normalizeFlights(await res.json())
		return Response.json(flights)
	} catch (err) {
		console.error('OpenSky fetch failed:', err)
		return Response.json({ error: 'Failed to fetch flights' }, { status: 503 })
	}
}
