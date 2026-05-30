import type { TrackPoint } from '@/lib/types/flight'

export interface InterpolatedPosition {
	lat: number
	lon: number
	baroAltitude: number
	heading: number
}

function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t
}

// Interpolate heading via the shortest arc
function lerpAngle(a: number, b: number, t: number): number {
	let diff = b - a
	while (diff > 180) diff -= 360
	while (diff < -180) diff += 360
	return a + diff * t
}

export function interpolateFlight(
	path: TrackPoint[],
	timestamp: number,
): InterpolatedPosition | null {
	if (path.length === 0) return null

	if (timestamp <= path[0].time) {
		return {
			lat: path[0].lat,
			lon: path[0].lon,
			baroAltitude: path[0].baroAltitude ?? 0,
			heading: path[0].heading ?? 0,
		}
	}

	const last = path[path.length - 1]
	if (timestamp >= last.time) {
		return {
			lat: last.lat,
			lon: last.lon,
			baroAltitude: last.baroAltitude ?? 0,
			heading: last.heading ?? 0,
		}
	}

	// Binary search for surrounding waypoints
	let lo = 0
	let hi = path.length - 1
	while (lo + 1 < hi) {
		const mid = (lo + hi) >> 1
		if (path[mid].time <= timestamp) lo = mid
		else hi = mid
	}

	const p1 = path[lo]
	const p2 = path[hi]
	const t = (timestamp - p1.time) / (p2.time - p1.time)

	return {
		lat: lerp(p1.lat, p2.lat, t),
		lon: lerp(p1.lon, p2.lon, t),
		baroAltitude: lerp(p1.baroAltitude ?? 0, p2.baroAltitude ?? 0, t),
		heading: lerpAngle(p1.heading ?? 0, p2.heading ?? 0, t),
	}
}
