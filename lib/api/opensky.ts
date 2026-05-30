import type { Flight, FlightTrack, TrackPoint } from '@/lib/types/flight'

// OpenSky /states/all field indices
const F_ICAO24 = 0
const F_CALLSIGN = 1
const F_COUNTRY = 2
const F_LON = 5
const F_LAT = 6
const F_BARO_ALT = 7
const F_ON_GROUND = 8
const F_VELOCITY = 9
const F_HEADING = 10
const F_VERTICAL_RATE = 11
const F_SQUAWK = 14

type StateVector = (string | number | boolean | null)[]

export function normalizeFlights(raw: { states: StateVector[] | null }): Flight[] {
	if (!raw.states) return []

	const flights: Flight[] = []
	for (const s of raw.states) {
		const lat = s[F_LAT] as number | null
		const lon = s[F_LON] as number | null
		if (lat === null || lon === null) continue

		const squawk = (s[F_SQUAWK] as string | null) || undefined
		flights.push({
			icao24: s[F_ICAO24] as string,
			callsign: ((s[F_CALLSIGN] as string) || '').trim(),
			country: (s[F_COUNTRY] as string) || '',
			lat,
			lon,
			baroAltitude: s[F_BARO_ALT] as number | null,
			onGround: s[F_ON_GROUND] as boolean,
			velocity: s[F_VELOCITY] as number | null,
			heading: s[F_HEADING] as number | null,
			verticalRate: s[F_VERTICAL_RATE] as number | null,
			squawk,
		})
	}
	return flights
}

// OpenSky /tracks/all path format: [time, lat, lon, baro_alt, heading, on_ground]
export function normalizeTrack(raw: {
	icao24: string
	callsign: string
	startTime: number
	endTime: number
	path: [number, number, number, number | null, number | null, boolean][]
}): FlightTrack {
	const path: TrackPoint[] = raw.path.map(p => ({
		time: p[0],
		lat: p[1],
		lon: p[2],
		baroAltitude: p[3],
		heading: p[4],
	}))

	return {
		icao24: raw.icao24,
		callsign: (raw.callsign || '').trim(),
		startTime: raw.startTime,
		endTime: raw.endTime,
		path,
	}
}
