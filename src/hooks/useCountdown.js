import { useEffect, useState } from 'react'

const pad = (n) => String(Math.max(0, n)).padStart(2, '0')

function diffToParts(target) {
  const clamped = Math.max(0, target - Date.now())
  return {
    days: pad(Math.floor(clamped / 86400000)),
    hours: pad(Math.floor((clamped % 86400000) / 3600000)),
    minutes: pad(Math.floor((clamped % 3600000) / 60000)),
    seconds: pad(Math.floor((clamped % 60000) / 1000))
  }
}

export function useCountdown(eventDate) {
  const target = new Date(eventDate).getTime()
  const [parts, setParts] = useState(() => diffToParts(target))

  useEffect(() => {
    setParts(diffToParts(target))
    const id = setInterval(() => setParts(diffToParts(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  return parts
}
