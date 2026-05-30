// Altitude-based color coding for flight visualization
export function altToColor(altMeters: number | null): string {
	if (altMeters === null || altMeters <= 0) return '#f59e0b'   // amber - ground/unknown
	if (altMeters < 3000) return '#fb923c'                        // orange - low
	if (altMeters < 6000) return '#facc15'                        // yellow - climbing
	if (altMeters < 9000) return '#34d399'                        // green - mid
	if (altMeters < 11000) return '#22d3ee'                       // cyan - cruise approach
	return '#bae6fd'                                               // light blue - high cruise
}
