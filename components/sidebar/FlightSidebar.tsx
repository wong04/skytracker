'use client'

import { useUIStore } from '@/lib/store/uiStore'
import { useFlightStore } from '@/lib/store/flightStore'
import { usePlaybackStore } from '@/lib/store/playbackStore'
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Plane } from 'lucide-react'
import FlightDetails from './FlightDetails'
import PlaybackControls from './PlaybackControls'
import { getAirlineName } from '@/lib/utils/airlines'

export default function FlightSidebar() {
	const sidebarOpen = useUIStore(s => s.sidebarOpen)
	const setSidebarOpen = useUIStore(s => s.setSidebarOpen)
	const selectedFlight = useFlightStore(s => s.selectedFlight)
	const setSelectedFlight = useFlightStore(s => s.setSelectedFlight)
	const setTrack = usePlaybackStore(s => s.setTrack)

	const handleClose = (open: boolean) => {
		if (!open) {
			setSidebarOpen(false)
			setSelectedFlight(null)
			setTrack(null)
		}
	}

	const callsign = selectedFlight?.callsign || selectedFlight?.icao24.toUpperCase() || ''
	const airlineName = selectedFlight ? getAirlineName(callsign) : null

	return (
		<Sheet open={sidebarOpen} onOpenChange={handleClose}>
			<SheetContent
				side="right"
				className="w-80 sm:w-88 border-l border-white/[0.07] bg-[#0f0f0f]/95 backdrop-blur-xl overflow-y-auto flex flex-col p-0"
			>
				{/* Header */}
				<SheetHeader className="px-5 pt-5 pb-4 border-b border-white/[0.06]">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2.5 min-w-0">
							<div className="h-7 w-7 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center shrink-0">
								<Plane className="h-3.5 w-3.5 text-cyan-400" />
							</div>
							<div className="min-w-0">
								<SheetTitle className="font-mono font-semibold text-sm text-white truncate leading-tight">
									{callsign || 'Aircraft Details'}
								</SheetTitle>
								{airlineName && (
									<p className="text-[11px] text-white/40 truncate leading-tight mt-0.5">{airlineName}</p>
								)}
							</div>
						</div>
						{selectedFlight && (
							<Badge
								variant="outline"
								className={`text-[10px] shrink-0 rounded-full px-2 py-0.5 border font-medium ${
									selectedFlight.onGround
										? 'border-amber-400/30 text-amber-400 bg-amber-400/10'
										: 'border-emerald-400/30 text-emerald-400 bg-emerald-400/10'
								}`}
							>
								{selectedFlight.onGround ? 'Ground' : 'Airborne'}
							</Badge>
						)}
					</div>
				</SheetHeader>

				{/* Body */}
				<div className="flex-1 px-5 py-4 space-y-4 pb-8">
					<FlightDetails />
					<PlaybackControls />
				</div>
			</SheetContent>
		</Sheet>
	)
}
