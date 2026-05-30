'use client'

import { useMemo } from 'react'
import { useFlightStore } from '@/lib/store/flightStore'
import { useUIStore } from '@/lib/store/uiStore'
import type { AltBand } from '@/lib/store/uiStore'
import type { Flight } from '@/lib/types/flight'

export function getAltBand(flight: Flight): AltBand {
	if (flight.onGround || !flight.baroAltitude || flight.baroAltitude <= 0) return 'ground'
	if (flight.baroAltitude < 3000) return 'low'
	if (flight.baroAltitude < 7500) return 'mid'
	return 'high'
}

export function useFilteredFlights(): Flight[] {
	const flights = useFlightStore(s => s.liveFlights)
	const filters = useUIStore(s => s.filters)

	return useMemo(() => {
		const { countries, altBands, airlinePrefixes } = filters
		const noFilters = countries.length === 0 && altBands.length === 0 && airlinePrefixes.length === 0
		if (noFilters) return flights

		return flights.filter(f => {
			if (countries.length > 0 && !countries.includes(f.country)) return false
			if (altBands.length > 0 && !altBands.includes(getAltBand(f))) return false
			if (airlinePrefixes.length > 0) {
				const prefix = f.callsign?.slice(0, 3).toUpperCase()
				if (!prefix || !airlinePrefixes.includes(prefix)) return false
			}
			return true
		})
	}, [flights, filters])
}

/** Returns the top N countries/airlines by flight count in the current live data */
export function useFilterOptions() {
	const flights = useFlightStore(s => s.liveFlights)

	return useMemo(() => {
		const countryCounts = new Map<string, number>()
		const airlineCounts = new Map<string, number>()

		for (const f of flights) {
			if (f.country) countryCounts.set(f.country, (countryCounts.get(f.country) ?? 0) + 1)
			const prefix = f.callsign?.slice(0, 3).toUpperCase()
			if (prefix && prefix.length === 3 && /^[A-Z]{3}$/.test(prefix)) {
				airlineCounts.set(prefix, (airlineCounts.get(prefix) ?? 0) + 1)
			}
		}

		const topCountries = [...countryCounts.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 20)
			.map(([country]) => country)

		const topAirlines = [...airlineCounts.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 20)
			.map(([prefix]) => prefix)

		return { topCountries, topAirlines }
	}, [flights])
}
