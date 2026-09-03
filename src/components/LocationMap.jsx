import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'

// Widget lokasi interaktif untuk recap RSVP: kartu kecil dengan nama tempat,
// menampilkan PETA ASLI (ubin OpenStreetMap di sekitar koordinat venue)
// sebagai preview sejak awal — bukan cuma muncul setelah diketuk. Ketuk
// tetap memperbesar kartu untuk lihat koordinat + tombol "Buka di Maps".
//
// Ubin diambil dari tile.openstreetmap.org — satu-satunya request jaringan
// ke pihak ketiga di seluruh situs ini. Sempat dicoba pakai basemap CARTO
// (light_all/dark_all) tapi anonymous access mereka sekarang mensyaratkan
// API key — tanpa key, ubinnya tetap balas 200 tapi dibubuhi watermark
// "API KEY REQUIRED" di tengah gambar (ketahuan pas dites langsung, bukan
// dari dokumentasi). OSM tidak butuh key untuk pemakaian wajar/rendah volume
// begini, tapi WAJIB atribusi (syarat lisensi ODbL) — lihat .location-attribution.
function latLngToTile(lat, lng, zoom) {
  const n = 2 ** zoom
  const x = Math.floor(((lng + 180) / 360) * n)
  const latRad = (lat * Math.PI) / 180
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n)
  return { x, y }
}

function getTileUrl(x, y, z) {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
}

function formatCoordinates(lat, lng) {
  const latDir = lat >= 0 ? 'N' : 'S'
  const lngDir = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`
}

export function LocationMap({
  location,
  latitude,
  longitude,
  zoom = 14,
  mapsUrl,
  className,
}) {
  const [isHovered, setIsHovered] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [tilesLoaded, setTilesLoaded] = useState(false)
  const containerRef = useRef(null)

  // Tinggi kartu ini di-drive dari JS (motion `animate`), jadi media query
  // CSS biasa tidak bisa menyentuhnya — ambang sama dengan
  // `@media (max-height: 620px)` di style.css supaya RSVP tetap muat 1 layar
  // di HP pendek/landscape juga, bukan cuma di viewport standar.
  const [isShort, setIsShort] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-height: 620px)')
    const update = () => setIsShort(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useTransform(mouseY, [-50, 50], [6, -6])
  const rotateY = useTransform(mouseX, [-50, 50], [-6, 6])
  const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 })
  const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 })

  const coordinates = useMemo(() => formatCoordinates(latitude, longitude), [latitude, longitude])

  // Grid 3x3 ubin di sekeliling titik pusat, supaya kartu tetap penuh peta
  // walau di-pan/zoom sedikit lewat tilt — sama seperti pola aslinya.
  const tiles = useMemo(() => {
    const center = latLngToTile(latitude, longitude, zoom)
    const list = []
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        list.push({ url: getTileUrl(center.x + dx, center.y + dy, zoom), offsetX: dx, offsetY: dy })
      }
    }
    return list
  }, [latitude, longitude, zoom])

  // Preload begitu widget mount — peta sudah tampil sebagai preview sejak
  // awal (bukan cuma saat diketuk), jadi tidak ada lagi "jeda pop-in" untuk
  // ditunggu di titik manapun.
  useEffect(() => {
    let loadedCount = 0
    setTilesLoaded(false)
    tiles.forEach((tile) => {
      const img = new Image()
      img.onload = img.onerror = () => {
        loadedCount++
        if (loadedCount === tiles.length) setTilesLoaded(true)
      }
      img.src = tile.url
    })
  }, [tiles])

  // Tilt ini cuma jalan lewat mousemove — di HP (target utama situs ini) tidak
  // pernah terpicu, jadi diam saja tanpa mengganggu. Ketuk untuk expand tetap
  // jalan di kedua device karena pakai onClick, bukan hover.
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

  return (
    <motion.div
      ref={containerRef}
      className={`location-map${isExpanded ? '' : ' is-idle'}${className ? ` ${className}` : ''}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={() => setIsExpanded((v) => !v)}
    >
      <motion.div
        className="location-map-card"
        style={{ rotateX: springRotateX, rotateY: springRotateY, transformStyle: 'preserve-3d' }}
        animate={{ height: isExpanded ? (isShort ? 196 : 236) : (isShort ? 108 : 130) }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
      >
        <div className="location-map-gradient" />

        {/* Peta sekarang selalu terpasang (bukan lagi di-mount/unmount lewat
            AnimatePresence saat expand) — tamu lihat preview lokasi sejak
            awal; ketuk cuma memperbesar kartu untuk baca koordinat + tombol
            Maps, bukan lagi "membuka" peta yang tadinya kosong. */}
        <div className="location-tiles">
          <div className="location-tiles-grid">
            {tiles.map((tile, i) => (
              <motion.img
                key={tile.url}
                src={tile.url}
                alt=""
                className="location-tile"
                style={{ left: `${(tile.offsetX + 1) * 256}px`, top: `${(tile.offsetY + 1) * 256}px` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: tilesLoaded ? 1 : 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
                onError={(e) => { e.currentTarget.style.opacity = 0 }}
              />
            ))}
          </div>
        </div>

        {!tilesLoaded && <div className="location-tiles-placeholder" />}

        <div className="location-pin">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="var(--gold)" />
            <circle cx="12" cy="9" r="2.5" fill="var(--cream)" />
          </svg>
        </div>

        <div className="location-map-fade" />

        {/* Wajib secara lisensi (ODbL) — jangan dihapus selama masih pakai
            ubin gratis OpenStreetMap ini. */}
        <span className="location-attribution">© OpenStreetMap contributors</span>

        <div className="location-map-content">
          <motion.svg
            width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="location-map-icon"
            animate={{ opacity: isExpanded ? 0 : 1 }} transition={{ duration: 0.3 }}
          >
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" x2="9" y1="3" y2="18" />
            <line x1="15" x2="15" y1="6" y2="21" />
          </motion.svg>

          <div className="location-bottom">
            <motion.h3 className="location-title" animate={{ x: isHovered ? 3 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
              {location}
            </motion.h3>

            <AnimatePresence>
              {isExpanded && (
                <motion.p
                  className="location-coords"
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {coordinates}
                </motion.p>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isExpanded && mapsUrl && (
                <motion.a
                  className="location-open-maps"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  initial={{ opacity: 0, y: 6, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: 6, height: 0 }}
                  transition={{ duration: 0.25, delay: 0.1 }}
                >
                  Buka di Maps
                </motion.a>
              )}
            </AnimatePresence>

            <motion.div
              className="location-underline"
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
