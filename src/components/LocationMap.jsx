import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform
} from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

// Adapted from a shadcn/Tailwind/Next.js component into this project's
// plain-CSS + Vite setup — see .location-map* rules in style.css.

function latLngToTile(lat, lng, zoom) {
  const n = 2 ** zoom
  const x = Math.floor(((lng + 180) / 360) * n)
  const latRad = (lat * Math.PI) / 180
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n)
  return { x, y }
}

function getTileUrl(x, y, z) {
  return `https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/${z}/${x}/${y}.png`
}

export default function LocationMap({
  location = 'SHIRUSHI',
  latitude = -7.863611,
  longitude = 112.532694,
  zoom = 13,
  defaultExpanded = false
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
  const [tilesLoaded, setTilesLoaded] = useState(false)
  const containerRef = useRef(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useTransform(mouseY, [-50, 50], [6, -6])
  const rotateY = useTransform(mouseX, [-50, 50], [-6, 6])
  const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 })
  const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 })

  const tiles = useMemo(() => {
    const centerTile = latLngToTile(latitude, longitude, zoom)
    const tileUrls = []
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        tileUrls.push({
          url: getTileUrl(centerTile.x + dx, centerTile.y + dy, zoom),
          offsetX: dx,
          offsetY: dy
        })
      }
    }
    return tileUrls
  }, [latitude, longitude, zoom])

  useEffect(() => {
    let loadedCount = 0
    const markLoaded = () => {
      loadedCount++
      if (loadedCount === tiles.length) setTilesLoaded(true)
    }
    tiles.forEach((tile) => {
      const img = new Image()
      img.onload = markLoaded
      img.onerror = markLoaded
      img.src = tile.url
    })
  }, [tiles])

  const handleMouseMove = (e) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    mouseX.set(e.clientX - (rect.left + rect.width / 2))
    mouseY.set(e.clientY - (rect.top + rect.height / 2))
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
    setIsHovered(false)
  }

  const toggleExpanded = () => setIsExpanded((v) => !v)

  return (
    <motion.div
      ref={containerRef}
      className="location-map"
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`Peta lokasi: ${location}`}
      style={{ perspective: 1000 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={toggleExpanded}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggleExpanded()
        }
      }}
    >
      <motion.div
        className="location-map-card"
        style={{ rotateX: springRotateX, rotateY: springRotateY, transformStyle: 'preserve-3d' }}
        animate={{ height: isExpanded ? 260 : 130 }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
      >
        <div className="location-map-sheen" />

        {/* Tiles/marker render in both states — a small always-visible
           preview of the real map, not just a reveal-on-click. */}
        <div className="location-map-tiles-wrap">
          <div className="location-map-tiles">
            <div className="location-map-tiles-grid">
              {tiles.map((tile, index) => (
                <motion.img
                  key={tile.url}
                  src={tile.url}
                  alt=""
                  className="location-map-tile"
                  style={{
                    left: `${(tile.offsetX + 1) * 256}px`,
                    top: `${(tile.offsetY + 1) * 256}px`
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: tilesLoaded ? 1 : 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                />
              ))}
            </div>
          </div>

          {!tilesLoaded && <div className="location-map-loading" />}

          <div className="location-map-marker">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                fill="var(--gold)"
              />
              <circle cx="12" cy="9" r="2.5" fill="var(--green-900)" />
            </svg>
          </div>

          <div className="location-map-fade-top" />
          <div className="location-map-fade-bottom" />
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.a
              className="location-map-cta"
              href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25, delay: 0.15 }}
            >
              Buka di Google Maps
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </motion.a>
          )}
        </AnimatePresence>

        <div className="location-map-content">
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--gold)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="location-map-icon"
            animate={{ opacity: isExpanded ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" x2="9" y1="3" y2="18" />
            <line x1="15" x2="15" y1="6" y2="21" />
          </motion.svg>

          <div className="location-map-labels">
            <motion.h3
              className="location-map-title"
              animate={{ x: isHovered ? 4 : 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              {location}
            </motion.h3>

            <motion.div
              className="location-map-underline"
              initial={{ scaleX: 0.3 }}
              animate={{ scaleX: isHovered || isExpanded ? 1 : 0.3 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
