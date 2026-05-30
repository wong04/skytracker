'use client'

import { useState, useEffect, useCallback } from 'react'
import {
	Command,
	CommandInput,
	CommandList,
	CommandItem,
	CommandEmpty,
	CommandGroup,
} from '@/components/ui/command'
import { useUIStore } from '@/lib/store/uiStore'
import { useFlightStore } from '@/lib/store/flightStore'
import { useFlightSearch } from '@/lib/hooks/useFlightSearch'
import { formatAltitude } from '@/lib/utils/format'
import { Plane } from 'lucide-react'
import type { Flight } from '@/lib/types/flight'

const COUNTRY_FLAGS: Record<string, string> = {
	'United States': '🇺🇸',
	'Germany': '🇩🇪',
	'United Kingdom': '🇬🇧',
	'France': '🇫🇷',
	'Netherlands': '🇳🇱',
	'China': '🇨🇳',
	'Japan': '🇯🇵',
	'Australia': '🇦🇺',
	'Canada': '🇨🇦',
	'Spain': '🇪🇸',
	'Italy': '🇮🇹',
	'Brazil': '🇧🇷',
	'Russia': '🇷🇺',
	'Switzerland': '🇨🇭',
	'Belgium': '🇧🇪',
	'Turkey': '🇹🇷',
	'Norway': '🇳🇴',
	'Sweden': '🇸🇪',
	'Austria': '🇦🇹',
	'Poland': '🇵🇱',
	'India': '🇮🇳',
	'South Korea': '🇰🇷',
	'Mexico': '🇲🇽',
	'Portugal': '🇵🇹',
	'Denmark': '🇩🇰',
}

function altBadgeClass(altitude: number | null): string {
	if (!altitude || altitude <= 0) return 'bg-amber-400/20 text-amber-400'
	if (altitude < 3000) return 'bg-orange-400/20 text-orange-400'
	if (altitude < 6000) return 'bg-yellow-400/20 text-yellow-400'
	if (altitude < 9000) return 'bg-emerald-400/20 text-emerald-400'
	return 'bg-cyan-400/20 text-cyan-400'
}

export default function SearchBar() {
	const [query, setQuery] = useState('')
	const searchOpen = useUIStore(s => s.searchOpen)
	const setSearchOpen = useUIStore(s => s.setSearchOpen)
	const setSelectedFlight = useFlightStore(s => s.setSelectedFlight)
	const setSidebarOpen = useUIStore(s => s.setSidebarOpen)

	const results = useFlightSearch(query)
	const topResults = results.slice(0, 20)

	// Keyboard shortcut: / to open, Escape to close
	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				setSearchOpen(false)
			} else if (e.key === '/' && !searchOpen && e.target === document.body) {
				e.preventDefault()
				setSearchOpen(true)
			}
		}
		window.addEventListener('keydown', handler)
		return () => window.removeEventListener('keydown', handler)
	}, [searchOpen, setSearchOpen])

	const handleSelect = useCallback((flight: Flight) => {
		setSelectedFlight(flight)
		setSidebarOpen(true)
		setSearchOpen(false)
		setQuery('')
	}, [setSelectedFlight, setSidebarOpen, setSearchOpen])

	if (!searchOpen) return null

	return (
		<div
			className="absolute inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm animate-in fade-in-0 duration-150"
			onClick={() => setSearchOpen(false)}
		>
			<div
				className="w-full max-w-md mx-4 animate-in fade-in-0 zoom-in-95 duration-150"
				onClick={e => e.stopPropagation()}
			>
				<Command className="rounded-2xl border border-white/[0.08] shadow-2xl bg-[#0f0f0f]/95 backdrop-blur-xl">
					<CommandInput
						placeholder="Search callsign or ICAO — e.g. UAL123"
						value={query}
						onValueChange={setQuery}
						autoFocus
						className="text-white placeholder:text-white/30 font-[family-name:var(--font-dm-sans)]"
					/>
					<CommandList>
						<CommandEmpty className="text-white/40 py-8 text-center text-sm">
							{query
								? 'No matching flights in current view.'
								: results.length === 0
								? 'No flights visible — try zooming out.'
								: 'Start typing to search...'
							}
						</CommandEmpty>
						{topResults.length > 0 && (
							<CommandGroup heading={query ? `${results.length} match${results.length !== 1 ? 'es' : ''}` : `${results.length} flights visible`}>
								{topResults.map(f => (
									<CommandItem
										key={f.icao24}
										value={`${f.callsign} ${f.icao24}`}
										onSelect={() => handleSelect(f)}
										className="cursor-pointer rounded-xl mx-1 my-0.5"
									>
										<Plane className="mr-2 h-3.5 w-3.5 text-cyan-400 shrink-0" />
										<div className="flex-1 min-w-0">
											<span className="font-mono font-semibold text-sm">
												{f.callsign || f.icao24.toUpperCase()}
											</span>
											<span className="ml-2 text-xs text-white/40">
												{COUNTRY_FLAGS[f.country] ?? ''} {f.country}
											</span>
										</div>
										<span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ml-2 shrink-0 ${altBadgeClass(f.baroAltitude)}`}>
											{formatAltitude(f.baroAltitude)}
										</span>
									</CommandItem>
								))}
							</CommandGroup>
						)}
					</CommandList>
				</Command>
				<p className="text-center text-xs text-white/25 mt-2.5">
					Press <kbd className="bg-white/[0.08] border border-white/10 px-1.5 py-0.5 rounded-lg text-white/40">Esc</kbd> to close
				</p>
			</div>
		</div>
	)
}
