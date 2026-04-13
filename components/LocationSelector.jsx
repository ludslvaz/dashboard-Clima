'use client'

import { useEffect, useState } from 'react'
import { Globe, MapPin, Building2, ChevronDown } from 'lucide-react'

// ── single select field ──────────────────────────────────────────────────────
function SelectField({ icon: Icon, label, value, onChange, options, disabled, placeholder }) {
  return (
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-1 mb-1.5">
        <Icon className="w-3 h-3 text-gray-400 shrink-0" />
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
          className={[
            'w-full appearance-none bg-white border border-gray-200 rounded-xl',
            'px-3 py-2 pr-8 text-sm shadow-sm',
            'focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300',
            'transition-all duration-150',
            disabled
              ? 'opacity-50 cursor-not-allowed text-gray-400'
              : 'text-gray-700 cursor-pointer hover:border-gray-300',
          ].join(' ')}
        >
          <option value="">{placeholder}</option>
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
      </div>
    </div>
  )
}

// ── main component ────────────────────────────────────────────────────────────
export default function LocationSelector({ onLocationSelect }) {
  // data lists
  const [countries, setCountries]     = useState([])  // [{ name, iso2, iso3 }]
  const [states, setStates]           = useState([])  // [{ name, state_code }]
  const [cities, setCities]           = useState([])  // string[]

  // selections
  const [country, setCountry]         = useState(null) // { name, iso2, iso3 }
  const [state, setState]             = useState(null) // { name, state_code }
  const [city, setCity]               = useState('')

  // loading flags
  const [loadingCountries, setLoadingCountries] = useState(true)
  const [loadingStates, setLoadingStates]       = useState(false)
  const [loadingCities, setLoadingCities]       = useState(false)
  const [geocoding, setGeocoding]               = useState(false)

  // ── initial cascade: Brazil → Maranhão → São Luís ────────────────────────
  useEffect(() => {
    let cancelled = false

    fetch('/api/locations?type=countries')
      .then(r => r.json())
      .then(async data => {
        if (cancelled || !Array.isArray(data)) return
        setCountries(data)
        setLoadingCountries(false)

        // Auto-select Brazil
        const brazil = data.find(c => c.name === 'Brazil')
        if (!brazil) return
        setCountry(brazil)

        // Load states for Brazil
        setLoadingStates(true)
        const stRes = await fetch('/api/locations?type=states&country=Brazil')
        const stData = await stRes.json()
        if (cancelled || !Array.isArray(stData)) return
        setStates(stData)
        setLoadingStates(false)

        // Auto-select Maranhão
        const maranhao = stData.find(s => s.name === 'Maranhão')
        if (!maranhao) return
        setState(maranhao)

        // Load cities for Maranhão
        setLoadingCities(true)
        const ciRes = await fetch('/api/locations?type=cities&country=Brazil&state=Maranh%C3%A3o')
        const ciData = await ciRes.json()
        if (cancelled || !Array.isArray(ciData)) return
        setCities(ciData)
        setLoadingCities(false)

        // Auto-select São Luís (without triggering geocode — page pre-fetches)
        const saoLuis = ciData.find(c => c === 'São Luís') ?? ciData[0] ?? ''
        setCity(saoLuis)
      })
      .catch(() => {
        if (cancelled) return
        setLoadingCountries(false)
        setLoadingStates(false)
        setLoadingCities(false)
      })

    return () => { cancelled = true }
  }, [])

  // ── user interaction handlers ─────────────────────────────────────────────
  function handleCountryChange(countryName) {
    const found = countries.find(c => c.name === countryName) ?? null
    setCountry(found)
    setState(null)
    setStates([])
    setCity('')
    setCities([])
    if (!found) return

    setLoadingStates(true)
    fetch(`/api/locations?type=states&country=${encodeURIComponent(found.name)}`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setStates(data) })
      .catch(() => {})
      .finally(() => setLoadingStates(false))
  }

  function handleStateChange(stateName) {
    const found = states.find(s => s.name === stateName) ?? null
    setState(found)
    setCity('')
    setCities([])
    if (!found || !country) return

    setLoadingCities(true)
    fetch(
      `/api/locations?type=cities&country=${encodeURIComponent(country.name)}&state=${encodeURIComponent(found.name)}`
    )
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setCities(data) })
      .catch(() => {})
      .finally(() => setLoadingCities(false))
  }

  async function handleCityChange(cityName) {
    setCity(cityName)
    if (!cityName || !country) return

    setGeocoding(true)
    try {
      const res = await fetch(
        `/api/locations?type=geocode&city=${encodeURIComponent(cityName)}&country=${encodeURIComponent(country.name)}`
      )
      const data = await res.json()
      if (data.lat && data.lon) {
        onLocationSelect({
          lat: data.lat,
          lon: data.lon,
          nome: cityName,
          pais: data.country_code || country.iso2 || '',
        })
      }
    } catch {}
    finally { setGeocoding(false) }
  }

  // ── derived options ───────────────────────────────────────────────────────
  const countryOptions = countries.map(c => c.name)
  const stateOptions   = states.map(s => s.name)

  return (
    <div className="flex flex-col sm:flex-row gap-3 flex-1">
      <SelectField
        icon={Globe}
        label="País"
        value={country?.name ?? ''}
        onChange={handleCountryChange}
        options={countryOptions}
        disabled={loadingCountries}
        placeholder={loadingCountries ? 'Carregando...' : 'Selecionar país'}
      />
      <SelectField
        icon={MapPin}
        label="Estado"
        value={state?.name ?? ''}
        onChange={handleStateChange}
        options={stateOptions}
        disabled={!country || loadingStates}
        placeholder={loadingStates ? 'Carregando...' : !country ? '← País primeiro' : 'Selecionar estado'}
      />
      <SelectField
        icon={Building2}
        label="Cidade"
        value={city}
        onChange={handleCityChange}
        options={cities}
        disabled={!state || loadingCities || geocoding}
        placeholder={
          loadingCities  ? 'Carregando...' :
          geocoding      ? 'Buscando...'   :
          !state         ? '← Estado primeiro' :
                           'Selecionar cidade'
        }
      />
    </div>
  )
}
