'use client'

import { create } from 'zustand'
import type { Flight } from '@/lib/types/flight'

interface FlightState {
	liveFlights: Flight[]
	selectedFlight: Flight | null
	lastUpdated: number
	apiError: string | null
	setFlights: (flights: Flight[]) => void
	setSelectedFlight: (flight: Flight | null) => void
	setApiError: (error: string | null) => void
}

export const useFlightStore = create<FlightState>((set, get) => ({
	liveFlights: [],
	selectedFlight: null,
	lastUpdated: 0,
	apiError: null,

	setFlights: (newFlights: Flight[]) => {
		set(state => {
			// Build map by icao24 for in-place mutation (preserves object refs for globe.gl)
			const existingMap = new Map(state.liveFlights.map(f => [f.icao24, f]))
			const updated = newFlights.map(nf => {
				const existing = existingMap.get(nf.icao24)
				if (existing) {
					// Explicit field copy — avoids leaking unknown fields from partial API responses
					existing.callsign = nf.callsign
					existing.country = nf.country
					existing.lat = nf.lat
					existing.lon = nf.lon
					existing.baroAltitude = nf.baroAltitude
					existing.onGround = nf.onGround
					existing.velocity = nf.velocity
					existing.heading = nf.heading
					existing.verticalRate = nf.verticalRate
					existing.squawk = nf.squawk
					return existing
				}
				return nf
			})

			// Keep selectedFlight in sync if it was updated; null it if flight left view
			const selected = state.selectedFlight
			const newSelected = selected
				? updated.find(f => f.icao24 === selected.icao24) ?? null
				: null

			return { liveFlights: updated, selectedFlight: newSelected, lastUpdated: Date.now() }
		})
	},

	setSelectedFlight: (flight: Flight | null) => set({ selectedFlight: flight }),
	setApiError: (error: string | null) => set({ apiError: error }),
}))
