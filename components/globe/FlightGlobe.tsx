'use client'

import React, { useRef, useCallback, useEffect, useState, useMemo } from 'react'
import GlobeBase from 'react-globe.gl'

// react-globe.gl types don't expose all globe.gl accessor props — cast via any
const Globe = GlobeBase as React.ComponentType<any>
import { useFlightStore } from '@/lib/store/flightStore'
import { useUIStore } from '@/lib/store/uiStore'
import { usePlaybackStore } from '@/lib/store/playbackStore'
import { useFlights } from '@/lib/hooks/useFlights'
import { useFilteredFlights } from '@/lib/hooks/useFilteredFlights'
import { interpolateFlight } from '@/lib/utils/geo'
import { createPlaneObject, updatePlaneObject } from './planeGeometry'
import type { Flight } from '@/lib/types/flight'
import type { Viewport } from '@/lib/store/uiStore'

const GLOBE_NIGHT = '//unpkg.com/three-globe/example/img/earth-night.jpg'
const GLOBE_BUMP = '//unpkg.com/three-globe/example/img/earth-topology.png'
const GLOBE_STARS = '//unpkg.com/three-globe/example/img/night-sky.png'

interface GlobeControls {
	autoRotate: boolean
	autoRotateSpeed: number
	addEventListener(event: string, handler: () => void): void
	removeEventListener(event: string, handler: () => void): void
}

interface GlobeRef {
	pointOfView(): { lat: number; lng: number; altitude: number }
	controls(): GlobeControls
}

function deriveViewport(pov: { lat: number; lng: number; altitude: number }): Viewport {
	const { lat, lng, altitude } = pov
	// Angular radius of the visible area from camera height (altitude in globe radii)
	const visRad = (180 / Math.PI) * Math.acos(Math.min(1, 1 / (1 + altitude))) * 1.15
	return {
		lamin: Math.max(-90, lat - visRad),
		lamax: Math.min(90, lat + visRad),
		lomin: Math.max(-180, lng - visRad),
		lomax: Math.min(180, lng + visRad),
	}
}

export default function FlightGlobe() {
	const globeRef = useRef<GlobeRef | null>(null)
	const viewportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const [dimensions, setDimensions] = useState({ w: 800, h: 600 })

	const flights = useFilteredFlights()
	const setSelectedFlight = useFlightStore(s => s.setSelectedFlight)
	const setSidebarOpen = useUIStore(s => s.setSidebarOpen)
	const sidebarOpen = useUIStore(s => s.sidebarOpen)
	const setViewport = useUIStore(s => s.setViewport)

	const track = usePlaybackStore(s => s.track)
	const playhead = usePlaybackStore(s => s.playhead)

	useFlights()

	useEffect(() => {
		const update = () => setDimensions({ w: window.innerWidth, h: window.innerHeight })
		update()
		window.addEventListener('resize', update)
		return () => window.removeEventListener('resize', update)
	}, [])

	const updateViewport = useCallback(() => {
		const pov = globeRef.current?.pointOfView?.()
		if (!pov) return
		setViewport(deriveViewport(pov))
	}, [setViewport])

	// Resume auto-rotation when sidebar is closed
	useEffect(() => {
		if (!sidebarOpen) {
			const controls = globeRef.current?.controls?.()
			if (controls) controls.autoRotate = true
		}
	}, [sidebarOpen])

	// Enable auto-rotation + wire viewport tracking after globe mounts
	useEffect(() => {
		let cleanupListener: (() => void) | null = null

		const timer = setTimeout(() => {
			const controls = globeRef.current?.controls?.()
			if (controls) {
				controls.autoRotate = true
				controls.autoRotateSpeed = 0.25
				updateViewport()

				const onControlsChange = () => {
					if (viewportTimerRef.current) clearTimeout(viewportTimerRef.current)
					viewportTimerRef.current = setTimeout(updateViewport, 1000)
				}
				controls.addEventListener('change', onControlsChange)
				cleanupListener = () => {
					controls.removeEventListener('change', onControlsChange)
					if (viewportTimerRef.current) {
						clearTimeout(viewportTimerRef.current)
						viewportTimerRef.current = null
					}
				}
			}
		}, 500)

		return () => {
			clearTimeout(timer)
			cleanupListener?.()
			if (viewportTimerRef.current) {
				clearTimeout(viewportTimerRef.current)
				viewportTimerRef.current = null
			}
		}
	}, [updateViewport])

	const handleFlightClick = useCallback((obj: object) => {
		const flight = obj as Flight
		setSelectedFlight(flight)
		setSidebarOpen(true)
		// Stop auto-rotation when user clicks a flight
		const controls = globeRef.current?.controls?.()
		if (controls) controls.autoRotate = false
	}, [setSelectedFlight, setSidebarOpen])

	// Historical flight path as arc data
	const trackPath = useMemo(() => {
		if (!track || track.path.length < 2) return []
		const points = track.path
			.filter(p => p.time <= playhead)
			.map(p => [p.lat, p.lon] as [number, number])
		if (points.length < 2) return []
		return [{ points }]
	}, [track, playhead])

	// Playback position marker
	const playbackMarker = useMemo(() => {
		if (!track) return []
		const pos = interpolateFlight(track.path, playhead)
		if (!pos) return []
		return [{ lat: pos.lat, lng: pos.lon, alt: (pos.baroAltitude ?? 0) / 6371000 * 5 }]
	}, [track, playhead])

	return (
		<Globe
			ref={globeRef}
			width={dimensions.w}
			height={dimensions.h}
			globeImageUrl={GLOBE_NIGHT}
			bumpImageUrl={GLOBE_BUMP}
			backgroundImageUrl={GLOBE_STARS}
			atmosphereColor="#4fc3f7"
			atmosphereAltitude={0.2}
			backgroundColor="rgba(0,0,0,0)"
			// Live flights as custom Three.js plane meshes
			objectsData={flights}
			objectThreeObject={createPlaneObject}
			objectThreeObjectUpdate={updatePlaneObject}
			objectLat={(d: object) => (d as Flight).lat}
			objectLng={(d: object) => (d as Flight).lon}
			objectAltitude={(d: object) => {
				const f = d as Flight
				if (f.onGround || !f.baroAltitude) return 0.001
				return Math.min(15000, Math.max(0, f.baroAltitude)) / 6371000 * 5
			}}
			onObjectClick={handleFlightClick}
			// Playback path
			pathsData={trackPath}
			pathPoints="points"
			pathPointLat={(p: object) => (p as [number, number])[0]}
			pathPointLng={(p: object) => (p as [number, number])[1]}
			pathColor={() => ['#22d3ee88', '#22d3ee']}
			pathStroke={1.5}
			pathDashLength={0.4}
			pathDashGap={0.15}
			pathDashAnimateTime={3000}
			// Playback position ring
			ringsData={playbackMarker}
			ringLat={(d: object) => (d as { lat: number }).lat}
			ringLng={(d: object) => (d as { lng: number }).lng}
			ringAltitude={(d: object) => (d as { alt: number }).alt}
			ringMaxRadius={2.5}
			ringPropagationSpeed={3}
			ringRepeatPeriod={700}
			ringColor={() => '#22d3ee'}
		/>
	)
}
