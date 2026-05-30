'use client'

import { useEffect, useRef } from 'react'
import { usePlaybackStore } from '@/lib/store/playbackStore'

export function usePlayback() {
	const isPlaying = usePlaybackStore(s => s.isPlaying)
	const playbackSpeed = usePlaybackStore(s => s.playbackSpeed)
	const track = usePlaybackStore(s => s.track)
	const setPlayhead = usePlaybackStore(s => s.setPlayhead)
	const setIsPlaying = usePlaybackStore(s => s.setIsPlaying)

	const rafRef = useRef<number | null>(null)
	const lastTimeRef = useRef<number | null>(null)

	useEffect(() => {
		if (!isPlaying || !track) {
			if (rafRef.current !== null) {
				cancelAnimationFrame(rafRef.current)
				rafRef.current = null
			}
			lastTimeRef.current = null
			return
		}

		const tick = (now: number) => {
			// Guard against track being cleared between RAF frame and effect cleanup
			if (!usePlaybackStore.getState().track) {
				cancelAnimationFrame(rafRef.current!)
				rafRef.current = null
				return
			}
			if (lastTimeRef.current !== null) {
				const deltaMs = now - lastTimeRef.current
				// Read latest playhead directly from store to avoid stale closure
				const current = usePlaybackStore.getState().playhead
				const next = current + (deltaMs / 1000) * playbackSpeed

				if (next >= track.endTime) {
					setPlayhead(track.endTime)
					setIsPlaying(false)
					return
				}
				setPlayhead(next)
			}
			lastTimeRef.current = now
			rafRef.current = requestAnimationFrame(tick)
		}

		rafRef.current = requestAnimationFrame(tick)
		return () => {
			if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
			lastTimeRef.current = null
		}
	}, [isPlaying, playbackSpeed, track, setPlayhead, setIsPlaying])
}
