'use client'

import { create } from 'zustand'

export interface Viewport {
	lamin: number
	lamax: number
	lomin: number
	lomax: number
}

export type AltBand = 'ground' | 'low' | 'mid' | 'high'

export interface Filters {
	countries: string[]
	altBands: AltBand[]
	airlinePrefixes: string[]
}

interface UIState {
	sidebarOpen: boolean
	searchOpen: boolean
	filterOpen: boolean
	viewport: Viewport | null
	filters: Filters
	setSidebarOpen: (open: boolean) => void
	setSearchOpen: (open: boolean) => void
	setFilterOpen: (open: boolean) => void
	setViewport: (viewport: Viewport) => void
	setFilters: (filters: Partial<Filters>) => void
	clearFilters: () => void
}

const DEFAULT_FILTERS: Filters = {
	countries: [],
	altBands: [],
	airlinePrefixes: [],
}

export const useUIStore = create<UIState>((set) => ({
	sidebarOpen: false,
	searchOpen: false,
	filterOpen: false,
	// Default to global bbox so flights load immediately on mount
	viewport: { lamin: -90, lamax: 90, lomin: -180, lomax: 180 },
	filters: DEFAULT_FILTERS,
	setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
	setSearchOpen: (searchOpen) => set({ searchOpen }),
	setFilterOpen: (filterOpen) => set({ filterOpen }),
	setViewport: (viewport) => set({ viewport }),
	setFilters: (partial) => set((s) => ({ filters: { ...s.filters, ...partial } })),
	clearFilters: () => set({ filters: DEFAULT_FILTERS }),
}))
