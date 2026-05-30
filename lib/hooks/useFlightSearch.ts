'use client'

import { useMemo } from 'react'
import { useFlightStore } from '@/lib/store/flightStore'
import type { Flight } from '@/lib/types/flight'

export function useFlightSearch(query: string): Flight[] {
	// Get the stable array reference from the store — never derive new arrays inside a Zustand selector,
	// as that causes getServerSnapshot to return a new reference on every call → infinite loop.
	const liveFlights = useFlightStore(s => s.liveFlights)

	return useMemo(() => {
		if (!query.trim()) return liveFlights.slice(0, 50)
		const q = query.toLowerCase()
		return liveFlights.filter(
			f => f.callsign.toLowerCase().includes(q) || f.icao24.toLowerCase().includes(q),
		)
	}, [liveFlights, query])
}
