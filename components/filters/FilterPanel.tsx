'use client'

import { useUIStore } from '@/lib/store/uiStore'
import { useFilterOptions } from '@/lib/hooks/useFilteredFlights'
import { AIRLINE_NAMES } from '@/lib/utils/airlines'
import { X } from 'lucide-react'
import type { AltBand } from '@/lib/store/uiStore'

const ALT_BANDS: { id: AltBand; label: string; activeClass: string }[] = [
	{ id: 'ground', label: 'Ground',  activeClass: 'bg-amber-400/15 border-amber-400/50 text-amber-300' },
	{ id: 'low',    label: 'Low',     activeClass: 'bg-orange-400/15 border-orange-400/50 text-orange-300' },
	{ id: 'mid',    label: 'Mid',     activeClass: 'bg-emerald-400/15 border-emerald-400/50 text-emerald-300' },
	{ id: 'high',   label: 'Cruise',  activeClass: 'bg-cyan-400/15 border-cyan-400/50 text-cyan-300' },
]

function toggle<T>(arr: T[], val: T): T[] {
	return arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]
}

function Chip({ label, active, onClick, activeClass }: {
	label: string
	active: boolean
	onClick: () => void
	activeClass?: string
}) {
	return (
		<button
			onClick={onClick}
			className={`
				text-[11px] font-medium px-3 py-1.5 rounded-full border transition-all duration-150
				active:scale-95 cursor-pointer select-none
				${active
					? (activeClass ?? 'bg-white/15 border-white/40 text-white')
					: 'bg-white/[0.03] border-white/[0.08] text-white/50 hover:bg-white/[0.07] hover:border-white/20 hover:text-white/70'
				}
			`}
		>
			{label}
		</button>
	)
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<div className="space-y-2.5">
			<p className="text-[10px] font-semibold tracking-[0.12em] text-white/25 uppercase">{title}</p>
			<div className="flex flex-wrap gap-1.5">{children}</div>
		</div>
	)
}

export default function FilterPanel() {
	const filterOpen = useUIStore(s => s.filterOpen)
	const filters = useUIStore(s => s.filters)
	const setFilters = useUIStore(s => s.setFilters)
	const clearFilters = useUIStore(s => s.clearFilters)
	const setFilterOpen = useUIStore(s => s.setFilterOpen)

	const { topCountries, topAirlines } = useFilterOptions()
	const activeCount = filters.countries.length + filters.altBands.length + filters.airlinePrefixes.length

	if (!filterOpen) return null

	return (
		<div className="absolute inset-0 z-40 flex items-start justify-start pt-[4.5rem] pl-4 pointer-events-none">
			<div className="pointer-events-auto w-72 rounded-2xl border border-white/[0.07] bg-[#0f0f0f]/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150 origin-top-left">

				{/* Header */}
				<div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]">
					<div className="flex items-center gap-2">
						<span className="text-sm font-semibold text-white">Filters</span>
						{activeCount > 0 && (
							<span className="h-5 min-w-5 px-1.5 rounded-full bg-cyan-400/20 border border-cyan-400/30 text-cyan-300 text-[10px] font-bold flex items-center justify-center">
								{activeCount}
							</span>
						)}
					</div>
					<div className="flex items-center gap-3">
						{activeCount > 0 && (
							<button
								onClick={clearFilters}
								className="text-[11px] text-white/40 hover:text-white/70 transition-colors"
							>
								Clear all
							</button>
						)}
						<button
							onClick={() => setFilterOpen(false)}
							className="text-white/30 hover:text-white/60 transition-colors"
						>
							<X className="h-3.5 w-3.5" />
						</button>
					</div>
				</div>

				{/* Body */}
				<div className="p-4 space-y-5 max-h-[70vh] overflow-y-auto">
					<Section title="Altitude">
						{ALT_BANDS.map(b => (
							<Chip
								key={b.id}
								label={b.label}
								active={filters.altBands.includes(b.id)}
								onClick={() => setFilters({ altBands: toggle(filters.altBands, b.id) })}
								activeClass={b.activeClass}
							/>
						))}
					</Section>

					{topAirlines.length > 0 && (
						<Section title="Airline">
							{topAirlines.map(prefix => (
								<Chip
									key={prefix}
									label={AIRLINE_NAMES[prefix] ?? prefix}
									active={filters.airlinePrefixes.includes(prefix)}
									onClick={() => setFilters({ airlinePrefixes: toggle(filters.airlinePrefixes, prefix) })}
								/>
							))}
						</Section>
					)}

					{topCountries.length > 0 && (
						<Section title="Country">
							{topCountries.map(c => (
								<Chip
									key={c}
									label={c}
									active={filters.countries.includes(c)}
									onClick={() => setFilters({ countries: toggle(filters.countries, c) })}
								/>
							))}
						</Section>
					)}
				</div>
			</div>
		</div>
	)
}
