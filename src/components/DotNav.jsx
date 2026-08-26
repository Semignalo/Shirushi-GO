const LABELS = { hero: 'Hero', about: 'About', works: 'Our Works', rsvp: 'RSVP' }

export default function DotNav({ panelIds, activeId, onNavigate }) {
  return (
    <nav id="dots" aria-label="Navigasi bagian undangan">
      {panelIds.map((id) => (
        <button
          key={id}
          type="button"
          data-target={id}
          aria-label={LABELS[id] ?? id}
          className={activeId === id ? 'is-active' : ''}
          onClick={() => onNavigate(id)}
        />
      ))}
    </nav>
  )
}
