import { memo } from 'react'
import type L from 'leaflet'
import { MAP_BOUNDS } from '../config/mapConfig'
import { useLang } from '../i18n'

const MapControls = memo(function MapControls({ map }: { map: L.Map | null }) {
  const { t } = useLang()
  const btn =
    'w-11 h-11 flex items-center justify-center rounded-xl bg-[#1A1525]/95 border border-white/10 text-white text-xl active:bg-accent/30 hover:border-accent/60 shadow-lg'
  return (
    <div className="absolute right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[500] flex flex-col gap-2">
      <button className={btn} aria-label={t.zoomIn} onClick={() => map?.zoomIn()}>
        +
      </button>
      <button className={btn} aria-label={t.zoomOut} onClick={() => map?.zoomOut()}>
        −
      </button>
      <button
        className={btn}
        aria-label={t.centerMap}
        onClick={() => map?.fitBounds(MAP_BOUNDS, { animate: true })}
      >
        ◎
      </button>
    </div>
  )
})

export default MapControls
