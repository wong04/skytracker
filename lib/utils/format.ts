export function formatAltitude(meters: number | null): string {
	if (meters === null) return 'N/A'
	const feet = Math.round(meters * 3.28084)
	return `${feet.toLocaleString()} ft`
}

export function formatSpeed(ms: number | null): string {
	if (ms === null) return 'N/A'
	const knots = Math.round(ms * 1.94384)
	return `${knots} kts`
}

export function formatHeading(deg: number | null): string {
	if (deg === null) return 'N/A'
	const d = Math.round(deg)
	const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'N']
	const label = dirs[Math.round(d / 45)]
	return `${d}° ${label}`
}

export function formatVerticalRate(ms: number | null): string {
	if (ms === null) return 'N/A'
	const fpm = Math.round(ms * 196.85)
	const sign = fpm > 0 ? '+' : ''
	return `${sign}${fpm.toLocaleString()} fpm`
}

export function formatUnixTime(unix: number): string {
	return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
