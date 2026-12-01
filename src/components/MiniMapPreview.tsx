import { memo, useEffect, useRef } from 'react'
import L from 'leaflet'
import { createLeonidaTileLayer, LEONIDA_CRS, MAX_ZOOM, MIN_ZOOM } from '../config/mapConfig'

interface Props {
  coords: [number, number]
  color: string
  icon: string
}

/** Приближение z=4 (0.5 px/м): чёткий крупный план улиц и зданий вокруг точки. */
const MINI_ZOOM = 4

function makeCenterPin(color: string, icon: string) {
  return L.divIcon({
    className: 'pin-wrap',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `<div class="pin pin-drop pin-mini-ring" style="--c:${color}"><span>${icon}</span></div>`,
  })
}

const MiniMapPreview = memo(function MiniMapPreview({ coords, color, icon }: Props) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const pinRef = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const map = L.map(elRef.current, {
      crs: LEONIDA_CRS,
      preferCanvas: true,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
      zoomSnap: 0.5,
      minZoom: MIN_ZOOM,
      maxZoom: MAX_ZOOM,
    })

    createLeonidaTileLayer().addTo(map)
    map.setView(coords, MINI_ZOOM, { animate: false })
    mapRef.current = map

    const pin = L.marker(coords, {
      icon: makeCenterPin(color, icon),
      interactive: false,
    }).addTo(map)
    pinRef.current = pin

    const raf = requestAnimationFrame(() => map.invalidateSize(false))

    return () => {
      cancelAnimationFrame(raf)
      map.remove()
      mapRef.current = null
      pinRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const pin = pinRef.current
    if (!map || !pin) return
    pin.setLatLng(coords)
    pin.setIcon(makeCenterPin(color, icon))
    map.setView(coords, MINI_ZOOM, { animate: false })
  }, [coords, color, icon])

  return <div ref={elRef} className="w-full h-full pointer-events-none select-none bg-[var(--ocean-color,#3090B0)]" />
})

export default MiniMapPreview
