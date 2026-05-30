'use client'

import useSWR from 'swr'
import { useFlightStore } from '@/lib/store/flightStore'
import { useUIStore } from '@/lib/store/uiStore'
import type { Flight } from '@/lib/types/flight'
import type { Viewport } from '@/lib/store/uiStore'

function buildUrl(vp: Viewport): string {
	// Round to 1 decimal place for stable cache keys — small pans don't thrash the API
	const r = (n: number) => Math.round(n * 10) / 10
	return `/api/flights?lamin=${r(vp.lamin)}&lamax=${r(vp.lamax)}&lomin=${r(vp.lomin)}&lomax=${r(vp.lomax)}`
}

export function useFlights() {
	const setFlights = useFlightStore(s => s.setFlights)
	const setApiError = useFlightStore(s => s.setApiError)
	const viewport = useUIStore(s => s.viewport)

	const key = viewport ? buildUrl(viewport) : null

	const { error, isLoading } = useSWR<Flight[]>(
		key,
		(url: string) => fetch(url).then(r => {
			if (!r.ok) throw new Error(`HTTP ${r.status}`)
			return r.json()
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
