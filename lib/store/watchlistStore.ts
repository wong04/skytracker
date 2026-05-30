'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WatchlistState {
	watchlist: string[] // icao24 identifiers
	add: (icao24: string) => void
	remove: (icao24: string) => void
	has: (icao24: string) => boolean
}

export const useWatchlistStore = create<WatchlistState>()(
	persist(
		(set, get) => ({
			watchlist: [],
			add: (icao24) => set(s => ({ watchlist: [...s.watchlist, icao24] })),
			remove: (icao24) => set(s => ({ watchlist: s.watchlist.filter(id => id !== icao24) })),
			has: (icao24) => get().watchlist.includes(icao24),
		}),
		{ name: 'skytracker-watchlist' }
	)
)
