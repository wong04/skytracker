'use client'

import { useState, useEffect } from 'react'
import GlobeWrapper from '@/components/globe/GlobeWrapper'
import FlightSidebar from '@/components/sidebar/FlightSidebar'
import SearchBar from '@/components/search/SearchBar'
import FilterPanel from '@/components/filters/FilterPanel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useFlightStore } from '@/lib/store/flightStore'
import { useUIStore } from '@/lib/store/uiStore'
import { useWatchlistStore } from '@/lib/store/watchlistStore'
import { Search, SlidersHorizontal, Star } from 'lucide-react'

function SkyTrackerLogo() {
	return (
		<svg viewBox="0 0 40 48" fill="currentColor" className="h-5 w-5 text-cyan-400 shrink-0" style={{ filter: 'drop-shadow(0 0 6px #22d3ee88)' }}>
			<path d="M20 2 L22 7 L22 36 L20 40 L18 36 L18 7 Z" />
			<path d="M18 14 L1 24 L3.5 27.5 L18 21 Z" />
			<path d="M22 14 L39 24 L36.5 27.5 L22 21 Z" />
			<path d="M18 31 L9 39 L11 41 L18 34 Z" />
			<path d="M22 31 L31 39 L29 41 L22 34 Z" />
		</svg>
	)
}

function FlightCount() {
	const count = useFlightStore(s => s.liveFlights.length)
	const lastUpdated = useFlightStore(s => s.lastUpdated)
	const apiError = useFlightStore(s => s.apiError)
	const [tick, setTick] = useState(0)

	useEffect(() => {
		const id = setInterval(() => setTick(t => t + 1), 1200)
		return () => clearInterval(id)
	}, [])

	if (apiError) {
		return (
			<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border bg-red-400/5 border-red-400/20 text-red-400 text-[11px] font-medium font-mono">
				<span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
				API Error
			</div>
		)
	}

	const isStale = lastUpdated > 0 && Date.now() - lastUpdated > 20_000
	const dotColor = isStale
		? (tick % 2 === 0 ? 'bg-amber-400' : 'bg-amber-400/20')
		: (tick % 2 === 0 ? 'bg-cyan-400' : 'bg-cyan-400/20')

	return (
		<div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium font-mono
			${isStale
				? 'bg-amber-400/5 border-amber-400/20 text-amber-400'
				: 'bg-cyan-400/5 border-cyan-400/20 text-cyan-400'
			}`}
		>
			<span className={`h-1.5 w-1.5 rounded-full shrink-0 transition-opacity duration-700 ${dotColor}`} />
			{count > 0 ? `${count.toLocaleString()} flights` : 'Connecting...'}
		</div>
	)
}

function WatchingPill() {
	const count = useWatchlistStore(s => s.watchlist.length)
	if (count === 0) return null
	return (
		<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border bg-amber-400/5 border-amber-400/20 text-amber-400 text-[11px] font-medium font-mono">
			<Star className="h-3 w-3 fill-amber-400" />
			{count}
		</div>
	)
}

export default function Home() {
	const setSearchOpen = useUIStore(s => s.setSearchOpen)
	const searchOpen = useUIStore(s => s.searchOpen)
	const setFilterOpen = useUIStore(s => s.setFilterOpen)
	const filterOpen = useUIStore(s => s.filterOpen)
	const activeFilterCount = useUIStore(s =>
		s.filters.countries.length + s.filters.altBands.length + s.filters.airlinePrefixes.length
	)

	return (
		<main className="relative w-screen h-screen bg-[#0a0a0a] overflow-hidden">
			<GlobeWrapper />

			<div className="absolute inset-0 pointer-events-none">
				{/* Top bar */}
				<div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-auto">
					{/* Logo block */}
					<div className="flex items-center gap-2.5">
						<div className="flex items-center gap-2.5 bg-white/[0.04] backdrop-blur-xl rounded-2xl px-3.5 py-2.5 border border-white/[0.07]">
							<SkyTrackerLogo />
							<div className="flex flex-col">
								<span
									className="text-white font-semibold text-sm tracking-[0.15em] uppercase leading-tight"
									style={{ fontFamily: 'var(--font-outfit)' }}
								>
									SkyTracker
								</span>
								<span className="text-white/30 text-[10px] tracking-wider leading-tight">
									Real-time ADS-B · OpenSky
								</span>
							</div>
						</div>
						<FlightCount />
						<WatchingPill />
					</div>

					{/* Action buttons */}
					<div className="flex items-center gap-2">
						<button
							onClick={() => setFilterOpen(!filterOpen)}
							className={`relative flex items-center gap-2 px-3.5 py-2 rounded-full border text-sm font-medium transition-all duration-150
								${filterOpen || activeFilterCount > 0
									? 'bg-cyan-400/10 border-cyan-400/30 text-cyan-300'
									: 'bg-white/[0.04] border-white/[0.08] text-white/60 hover:bg-white/[0.07] hover:border-white/20 hover:text-white/80'
								}`}
						>
							<SlidersHorizontal className="h-3.5 w-3.5" />
							<span className="hidden sm:inline">Filter</span>
							{activeFilterCount > 0 && (
								<span className="h-4 w-4 rounded-full bg-cyan-400 text-black text-[9px] font-bold flex items-center justify-center absolute -top-1 -right-1">
									{activeFilterCount}
								</span>
							)}
						</button>

						<button
							onClick={() => setSearchOpen(!searchOpen)}
							className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/[0.08] bg-white/[0.04] text-white/60 text-sm font-medium hover:bg-white/[0.07] hover:border-white/20 hover:text-white/80 transition-all duration-150"
						>
							<Search className="h-3.5 w-3.5" />
							<span className="hidden sm:inline">Search</span>
							<kbd className="hidden sm:inline bg-white/[0.06] border border-white/[0.08] text-white/30 text-[10px] px-1.5 py-0.5 rounded-lg font-mono">/</kbd>
						</button>
					</div>
				</div>

				{/* Altitude legend */}
				<div className="absolute bottom-6 left-4">
					<div className="flex items-center gap-3 bg-white/[0.04] backdrop-blur-xl rounded-2xl px-3.5 py-2 border border-white/[0.07]">
						<span className="text-white/30 text-[11px] font-medium">Alt</span>
						{[
							{ color: 'bg-amber-400', label: 'Gnd' },
							{ color: 'bg-yellow-400', label: 'Low' },
							{ color: 'bg-emerald-400', label: 'Mid' },
							{ color: 'bg-cyan-400', label: 'Cruise' },
						].map(({ color, label }) => (
							<div key={label} className="flex items-center gap-1.5">
								<div className={`w-1.5 h-1.5 rounded-full ${color}`} />
								<span className="text-white/40 text-[11px]">{label}</span>
							</div>
						))}
					</div>
				</div>

				<div className="absolute bottom-6 right-4">
					<p className="text-white/20 text-xs">Click any aircraft for details</p>
				</div>
			</div>

			<SearchBar />
			<FilterPanel />
			<FlightSidebar />
		</main>
	)
}
