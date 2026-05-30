export interface Flight {
	icao24: string
	callsign: string
	country: string
	lat: number
	lon: number
	baroAltitude: number | null
	onGround: boolean
	velocity: number | null
	heading: number | null
	verticalRate: number | null
	squawk?: string
}

export interface TrackPoint {
	time: number
	lat: number
	lon: number
	baroAltitude: number | null
	heading: number | null
}

export interface FlightTrack {
	icao24: string
	callsign: string
	startTime: number
	endTime: number
	path: TrackPoint[]
}
