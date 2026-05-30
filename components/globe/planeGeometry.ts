import * as THREE from 'three'
import { altToColor } from '@/lib/utils/colors'
import { useFlightStore } from '@/lib/store/flightStore'
import { useWatchlistStore } from '@/lib/store/watchlistStore'
import type { Flight } from '@/lib/types/flight'

// Shared textures — created lazily on first use (client-side only)
let planeTexture: THREE.Texture | null = null
let dotTexture: THREE.Texture | null = null

function buildPlaneTexture(): THREE.Texture {
	const size = 64
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')!
	ctx.fillStyle = '#ffffff'

	// Fuselage — nose at top (+Y in texture = north for heading 0°)
	ctx.beginPath()
	ctx.moveTo(32, 6)
	ctx.lineTo(35, 12)
	ctx.lineTo(35, 52)
	ctx.lineTo(32, 56)
	ctx.lineTo(29, 52)
	ctx.lineTo(29, 12)
	ctx.closePath()
	ctx.fill()

	// Left wing
	ctx.beginPath()
	ctx.moveTo(29, 22)
	ctx.lineTo(3, 38)
	ctx.lineTo(8, 43)
	ctx.lineTo(29, 32)
	ctx.closePath()
	ctx.fill()

	// Right wing
	ctx.beginPath()
	ctx.moveTo(35, 22)
	ctx.lineTo(61, 38)
	ctx.lineTo(56, 43)
	ctx.lineTo(35, 32)
	ctx.closePath()
	ctx.fill()

	// Left tail fin
	ctx.beginPath()
	ctx.moveTo(29, 48)
	ctx.lineTo(18, 57)
	ctx.lineTo(21, 59)
	ctx.lineTo(29, 52)
	ctx.closePath()
	ctx.fill()

	// Right tail fin
	ctx.beginPath()
	ctx.moveTo(35, 48)
	ctx.lineTo(46, 57)
	ctx.lineTo(43, 59)
	ctx.lineTo(35, 52)
	ctx.closePath()
	ctx.fill()

	return new THREE.CanvasTexture(canvas)
}

function buildDotTexture(): THREE.Texture {
	const canvas = document.createElement('canvas')
	canvas.width = 32
	canvas.height = 32
	const ctx = canvas.getContext('2d')!
	ctx.fillStyle = '#ffffff'
	ctx.beginPath()
	ctx.arc(16, 16, 10, 0, Math.PI * 2)
	ctx.fill()
	return new THREE.CanvasTexture(canvas)
}

function getPlaneTexture(): THREE.Texture {
	if (!planeTexture) planeTexture = buildPlaneTexture()
	return planeTexture
}

function getDotTexture(): THREE.Texture {
	if (!dotTexture) dotTexture = buildDotTexture()
	return dotTexture
}

export function createPlaneObject(d: object): THREE.Sprite {
	const flight = d as Flight
	const heading = flight.onGround ? 0 : (flight.heading ?? 0)
	const mat = new THREE.SpriteMaterial({
		map: flight.onGround ? getDotTexture() : getPlaneTexture(),
		color: altToColor(flight.baroAltitude),
		rotation: -heading * (Math.PI / 180),
		sizeAttenuation: true,
		transparent: true,
		alphaTest: 0.05,
	})
	const sprite = new THREE.Sprite(mat)
	const s = flight.onGround ? 1.5 : 3
	sprite.scale.set(s, s, 1)
	return sprite
}

export function updatePlaneObject(obj: object, d: object): void {
	const sprite = obj as THREE.Sprite
	const flight = d as Flight
	const mat = sprite.material as THREE.SpriteMaterial

	const isSelected = useFlightStore.getState().selectedFlight?.icao24 === flight.icao24
	const isWatched = useWatchlistStore.getState().watchlist.includes(flight.icao24)

	const expectedTex = flight.onGround ? getDotTexture() : getPlaneTexture()
	if (mat.map !== expectedTex) {
		mat.map = expectedTex
		mat.needsUpdate = true
	}

	const heading = flight.onGround ? 0 : (flight.heading ?? 0)
	mat.rotation = -heading * (Math.PI / 180)

	if (isSelected) {
		mat.color.set('#ffffff')
		sprite.scale.set(6, 6, 1)
	} else if (isWatched) {
		mat.color.set('#fbbf24') // amber-400
		const s = flight.onGround ? 2.5 : 4.5
		sprite.scale.set(s, s, 1)
	} else {
		mat.color.set(altToColor(flight.baroAltitude))
		const s = flight.onGround ? 1.5 : 3
		sprite.scale.set(s, s, 1)
	}
}

export function disposePlaneObject(obj: THREE.Sprite): void {
	obj.material.dispose()
}
