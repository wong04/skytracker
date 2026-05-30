'use client'

import { useState, useRef } from 'react'
import { useFlightStore } from '@/lib/store/flightStore'
import { usePlaybackStore } from '@/lib/store/playbackStore'
import { Button } from '@/components/ui/button'
import { formatAltitude, formatSpeed, formatHeading, formatVerticalRate } from '@/lib/utils/format'
import { Gauge, Compass, Globe, History, TrendingUp, TrendingDown, Minus, Loader2, Copy, Check, Radio, AlertTriangle, Star } from 'lucide-react'
import { useWatchlistStore } from '@/lib/store/watchlistStore'

const EMERGENCY_SQUAWKS: Record<string, string> = {
	'7500': 'Hijack',
	'7600': 'Radio Failure',
	'7700': 'Emergency',
}

function StatCard({ label, value, icon, valueClass }: {
	label: string
	value: string
	icon: React.ReactNode
	valueClass?: string
}) {
	return (
		<div className="rounded-2xl bg-white/[0.04] border border-white/[0.07] p-3 space-y-1">
			<div className="text-white/40 text-[11px] flex items-center gap-1.5 font-medium">
				{icon}
				{label}
			</div>
			<div className={`font-semibold text-sm tracking-tight ${valueClass ?? 'text-white'}`}>
				{value}
			</div>
		</div>
	)
}

export default function FlightDetails() {
	const flight = useFlightStore(s => s.selectedFlight)
	const setTrack = usePlaybackStore(s => s.setTrack)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [copied, setCopied] = useState(false)
	const abortRef = useRef<AbortController | null>(null)
	const watchAdd = useWatchlistStore(s => s.add)
	const watchRemove = useWatchlistStore(s => s.remove)
	const isWatched = useWatchlistStore(s => flight ? s.watchlist.includes(flight.icao24) : false)

	const copyIcao = () => {
		if (!flight) return
		navigator.clipboard.writeText(flight.icao24.toUpperCase())
		setCopied(true)
		setTimeout(() => setCopied(false), 1500)
	}

	if (!flight) return null

	const loadHistory = async () => {
		if (abortRef.current) abortRef.current.abort()
		const controller = new AbortController()
		abortRef.current = controller

		setLoading(true)
		setError(null)
		try {
			const res = await fetch(`/api/tracks?icao24=${flight.icao24}`, {
				signal: controller.signal,
			})
			if (!res.ok) throw new Error(`HTTP ${res.status}`)
			const track = await res.json()
			if (!track.path || track.path.length === 0) {
				setError('No track data available for this flight')
				return
			}
			setTrack(track)
		} catch (e) {
			if (e instanceof Error && e.name === 'AbortError') return
			setError('Could not load flight history')
		} finally {
			setLoading(false)
		}
	}

	const vr = flight.verticalRate ?? 0
	const vrIcon = vr > 50
		? <TrendingUp className="h-3 w-3" />
		: vr < -50
		? <TrendingDown className="h-3 w-3" />
		: <Minus className="h-3 w-3" />
	const vrClass = vr > 500 ? 'text-emerald-400' : vr < -500 ? 'text-red-400' : 'text-white'

	const emergencyLabel = flight.squawk ? EMERGENCY_SQUAWKS[flight.squawk] : null

	return (
		<div className="space-y-3">
			{/* Emergency banner */}
			{emergencyLabel && (
				<div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2.5">
					<AlertTriangle className="h-3.5 w-3.5 text-red-400 shrink-0" />
					<div className="min-w-0">
						<span className="text-red-400 text-xs font-semibold">Emergency Squawk {flight.squawk}</span>
						<span className="text-red-400/70 text-[11px] ml-1.5">— {emergencyLabel}</span>
					</div>
				</div>
			)}

			{/* Telemetry grid */}
			<div className="grid grid-cols-2 gap-2">
				<StatCard
					label="Altitude"
					value={formatAltitude(flight.baroAltitude)}
					icon={<Gauge className="h-3 w-3" />}
				/>
				<StatCard
					label="Speed"
					value={formatSpeed(flight.velocity)}
					icon={<Gauge className="h-3 w-3" />}
				/>
				<StatCard
					label="Heading"
					value={formatHeading(flight.heading)}
					icon={<Compass className="h-3 w-3" />}
				/>
				<StatCard
					label="Vert. Rate"
					value={formatVerticalRate(flight.verticalRate)}
					icon={vrIcon}
					valueClass={vrClass}
				/>
			</div>

			{/* Origin info */}
			<div className="rounded-2xl bg-white/[0.04] border border-white/[0.07] p-3 space-y-2">
				<div className="flex items-center gap-1.5 text-white/40 text-[11px] font-medium">
					<Globe className="h-3 w-3" />
					Origin
				</div>
				<div className="text-sm font-medium text-white/90">{flight.country}</div>
				<div className="flex items-center gap-1.5 font-mono text-[11px] text-white/40">
					<span>ICAO: {flight.icao24.toUpperCase()}</span>
					<button
						onClick={copyIcao}
						className="hover:text-white/70 transition-colors"
					>
						{copied
							? <Check className="h-3 w-3 text-emerald-400" />
							: <Copy className="h-3 w-3" />
						}
					</button>
					<button
						onClick={() => isWatched ? watchRemove(flight.icao24) : watchAdd(flight.icao24)}
						className={`ml-auto transition-colors ${isWatched ? 'text-amber-400 hover:text-amber-300' : 'hover:text-white/70'}`}
						title={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
					>
						<Star className={`h-3 w-3 ${isWatched ? 'fill-amber-400' : ''}`} />
					</button>
				</div>
				<div className="font-mono text-[11px] text-white/30">
					{flight.lat.toFixed(4)}°, {flight.lon.toFixed(4)}°
				</div>
				{flight.squawk && !emergencyLabel && (
					<div className="flex items-center gap-1.5 font-mono text-[11px] text-white/30">
						<Radio className="h-3 w-3" />
						<span>Squawk {flight.squawk}</span>
					</div>
				)}
			</div>

			{error && (
				<p className="text-xs text-red-400/80 px-1">{error}</p>
			)}

			<Button
				variant="outline"
				size="sm"
				className="w-full gap-2 rounded-xl border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white hover:border-white/20 transition-all"
				onClick={loadHistory}
				disabled={loading}
			>
				{loading
					? <Loader2 className="h-3.5 w-3.5 animate-spin" />
					: <History className="h-3.5 w-3.5" />
				}
				{loading ? 'Loading history...' : 'Show Flight History'}
			</Button>
		</div>
	)
}
