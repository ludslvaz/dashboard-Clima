'use client'

import { useEffect, useRef, useState } from 'react'
import { Search, MapPin, Loader } from 'lucide-react'

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [fetching, setFetching] = useState(false)
  const timerRef = useRef(null)
  const containerRef = useRef(null)

  // Debounced geocoding
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      setFetching(true)
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=pt`
        )
        const data = await res.json()
        setResults(data.results ?? [])
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setFetching(false)
      }
    }, 350)

    return () => clearTimeout(timerRef.current)
  }, [query])

  // Close on outside click
  useEffect(() => {
    function onClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleSelect(r) {
    onSelect({
      nome: r.name,
      pais: r.country_code ?? '',
      lat: r.latitude,
      lon: r.longitude,
    })
    setQuery(r.name + (r.admin1 ? `, ${r.admin1}` : '') + (r.country ? `, ${r.country}` : ''))
    setOpen(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <div className="relative flex items-center">
        <span className="absolute left-3 text-gray-400 pointer-events-none">
          {fetching
            ? <Loader className="w-4 h-4 animate-spin" />
            : <Search className="w-4 h-4" />
          }
        </span>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Buscar cidade..."
          className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-xl border border-transparent focus:border-gray-300 focus:bg-white focus:outline-none transition-colors placeholder-gray-400"
        />
      </div>

      {open && results.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 max-h-64 overflow-y-auto">
          {results.map(r => (
            <li key={r.id}>
              <button
                onMouseDown={e => e.preventDefault()}
                onClick={() => handleSelect(r)}
                className="w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
              >
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <span className="text-sm font-medium text-gray-800">{r.name}</span>
                  {(r.admin1 || r.country) && (
                    <span className="text-xs text-gray-500 ml-1.5">
                      {[r.admin1, r.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && results.length === 0 && !fetching && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-xl border border-gray-100 px-4 py-3 text-sm text-gray-400 z-50">
          Nenhuma cidade encontrada
        </div>
      )}
    </div>
  )
}
