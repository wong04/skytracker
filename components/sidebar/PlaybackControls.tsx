'use client'

import { usePlaybackStore } from '@/lib/store/playbackStore'
import { usePlayback } from '@/lib/hooks/usePlayback'
import { Slider } from '@/components/ui/slider'
import { Play, Pause, X, Clock } from 'lucide-react'

const SPEEDS = [60, 300, 600, 1800] as const

function formatUTC(unix: number): string {
	const d = new Date(unix * 1000)
	const hh = d.getUTCHours().toString().padStart(2, '0')
	const mm = d.getUTCMinutes().toString().padStart(2, '0')
	const ss = d.getUTCSeconds().toString().padStart(2, '0')
	return `${hh}:${mm}:${ss}`
}

function formatDuration(seconds: number): string {
	const h = Math.floor(seconds / 3600)
	const m = Math.floor((seconds % 3600) / 60)
	if (h > 0) return `${h}h ${m}m`
	return `${m}m`
}

function speedLabel(s: number): string {
	return s >= 3600 ? `${s / 3600}h×` : s >= 60 ? `${s / 60}m×` : `${s}s×`
}

export default function PlaybackControls() {
	const track = usePlaybackStore(s => s.track)
	const playhead = usePlaybackStore(s => s.playhead)
	const isPlaying = usePlaybackStore(s => s.isPlaying)
	const playbackSpeed = usePlaybackStore(s => s.playbackSpeed)
	const setPlayhead = usePlaybackStore(s => s.setPlayhead)
	const setIsPlaying = usePlaybackStore(s => s.setIsPlaying)
	const setPlaybackSpeed = usePlaybackStore(s => s.setPlaybackSpeed)
	const setTrack = usePlaybackStore(s => s.setTrack)

	usePlayback()

	if (!track) return null

	const duration = track.endTime - track.startTime
	const progress = duration > 0 ? ((playhead - track.startTime) / duration) * 100 : 0

	return (
		<div className="rounded-2xl bg-white/[0.04] border border-white/[0.07] p-4 space-y-3.5">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-1.5 text-white/40 text-[11px] font-medium">
					<Clock className="h-3 w-3" />
					Flight History
				</div>
				<button
					onClick={() => setTrack(null)}
					className="text-white/30 hover:text-white/60 transition-colors"
				>
					<X className="h-3.5 w-3.5" />
				</button>
			</div>

			{/* Time range */}
			<div className="flex items-center justify-between font-mono text-[11px] text-white/30">
				<span>{formatUTC(track.startTime)} UTC</span>
				<span className="text-white/20">{formatDuration(duration)}</span>
				<span>{formatUTC(track.endTime)} UTC</span>
			</div>

			{/* Scrubber */}
			<div className="space-y-1.5">
				<Slider
					value={[progress]}
					min={0}
					max={100}
					step={0.05}
					onValueChange={(value: number | readonly number[]) => {
						const v = Array.isArray(value) ? value[0] : (value as number)
						setPlayhead(track.startTime + (v / 100) * duration)
					}}
				/>
				<div className="text-center font-mono text-[11px] text-cyan-400">
					{formatUTC(playhead)} UTC
				</div>
			</div>

			{/* Controls */}
			<div className="flex items-center gap-2">
				<button
					onClick={() => setIsPlaying(!isPlaying)}
					className="h-8 w-8 rounded-full border border-white/[0.1] bg-white/[0.05] hover:bg-white/[0.09] text-white/70 hover:text-white flex items-center justify-center transition-all shrink-0"
				>
					{isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
				</button>

				<div className="flex gap-1 ml-auto">
					{SPEEDS.map(s => (
						<button
							key={s}
							onClick={() => setPlaybackSpeed(s)}
							className={`px-2 py-1 rounded-full text-[10px] font-medium border transition-all duration-100
								${playbackSpeed === s
									? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-300'
									: 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:bg-white/[0.06] hover:text-white/60'
								}`}
						>
							{speedLabel(s)}
						</button>
					))}
				</div>
			</div>

			<p className="text-[10px] text-white/20 font-mono">
				{track.path.length} waypoints
			</p>
		</div>
	)
}
