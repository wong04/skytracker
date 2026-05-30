'use client'

import { create } from 'zustand'
import type { FlightTrack } from '@/lib/types/flight'

interface PlaybackState {
	track: FlightTrack | null
	playhead: number       // unix timestamp (seconds)
	isPlaying: boolean
	playbackSpeed: number  // 1x, 10x, 60x, 300x
	setTrack: (track: FlightTrack | null) => void
	setPlayhead: (t: number) => void
	setIsPlaying: (playing: boolean) => void
	setPlaybackSpeed: (speed: number) => void
}

export const usePlaybackStore = create<PlaybackState>((set) => ({
	track: null,
	playhead: 0,
	isPlaying: false,
	playbackSpeed: 60,

	setTrack: (track) => set({
		track,
		playhead: track?.startTime ?? 0,
		isPlaying: false,
	}),
	setPlayhead: (playhead) => set({ playhead }),
	setIsPlaying: (isPlaying) => set({ isPlaying }),
	setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
}))
