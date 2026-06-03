'use client'

import useSWR from 'swr'
import { useFlightStore } from '@/lib/store/flightStore'
import { useUIStore } from '@/lib/store/uiStore'
import { normalizeFlights } from '@/lib/api/opensky'
import type { Viewport } from '@/lib/store/uiStore'

function buildUrl(vp: Viewport): string {
	const r = (n: number) => Math.round(n * 10) / 10
	const base = 'https://opensky-network.org/api/states/all'
	return `${base}?lamin=${r(vp.lamin)}&lamax=${r(vp.lamax)}&lomin=${r(vp.lomin)}&lomax=${r(vp.lomax)}`
}

export function useFlights() {
	const setFlights = useFlightStore(s => s.setFlights)
	const setApiError = useFlightStore(s => s.setApiError)
	const viewport = useUIStore(s => s.viewport)

	const key = viewport ? buildUrl(viewport) : null

	const { error, isLoading } = useSWR(
		key,
		(url: string) => fetch(url).then(async r => {
			if (!r.ok) throw new Error(`HTTP ${r.status}`)
			return normalizeFlights(await r.json())
		}),
		{
			refreshInterval: 10000,
			revalidateOnFocus: false,
			dedupingInterval: 10000,
			onSuccess(data) {
				if (Array.isArray(data)) {
					setFlights(data)
					setApiError(null)
				}
			},
			onError() {
				setApiError('Failed to fetch flights')
			},
		}
	)

	return { error, isLoading }
}

