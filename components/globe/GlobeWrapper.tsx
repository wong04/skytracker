import dynamic from 'next/dynamic'

function GlobeLoadingOverlay() {
	return (
		<div className="w-full h-screen bg-black flex items-center justify-center">
			<div className="flex flex-col items-center gap-6">
				<svg viewBox="0 0 40 48" fill="#22d3ee" className="h-20 w-20" style={{ filter: 'drop-shadow(0 0 18px #22d3ee88)' }}>
					<path d="M20 2 L22 7 L22 36 L20 40 L18 36 L18 7 Z" />
					<path d="M18 14 L1 24 L3.5 27.5 L18 21 Z" />
					<path d="M22 14 L39 24 L36.5 27.5 L22 21 Z" />
					<path d="M18 31 L9 39 L11 41 L18 34 Z" />
					<path d="M22 31 L31 39 L29 41 L22 34 Z" />
				</svg>
				<div className="flex flex-col items-center gap-1">
					<span className="text-white font-semibold text-xl tracking-[0.2em] uppercase">SkyTracker</span>
					<span className="text-white/40 text-xs tracking-wider">Real-time ADS-B · OpenSky Network</span>
				</div>
				<div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
			</div>
		</div>
	)
}

const FlightGlobe = dynamic(() => import('./FlightGlobe'), {
	ssr: false,
	loading: () => <GlobeLoadingOverlay />,
})

export default function GlobeWrapper() {
	return (
		<div className="absolute inset-0">
			<FlightGlobe />
		</div>
	)
}
