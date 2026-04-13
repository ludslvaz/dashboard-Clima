import { NextResponse } from "next/server"

const COUNTRIESNOW = "https://countriesnow.space/api/v0.1"
const GEOCODING   = "https://geocoding-api.open-meteo.com/v1"

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type")

  switch (type) {
    case "countries": return getCountries()
    case "states":    return getStates(searchParams.get("country"))
    case "cities":    return getCities(searchParams.get("country"), searchParams.get("state"))
    case "geocode":   return geocode(searchParams.get("city"), searchParams.get("country"))
    default:          return NextResponse.json({ error: "Tipo inválido" }, { status: 400 })
  }
}

// Returns [{ name, iso2, iso3 }]
async function getCountries() {
  try {
    const res = await fetch(`${COUNTRIESNOW}/countries`, {
      signal: AbortSignal.timeout(10000),
    })
    const json = await res.json()
    if (json.error) throw new Error(json.msg)
    const list = json.data.map(c => ({
      name: c.country,
      iso2: c.iso2,
      iso3: c.iso3,
    }))
    list.sort((a, b) => a.name.localeCompare(b.name))
    return NextResponse.json(list)
  } catch {
    return NextResponse.json({ error: "Erro ao carregar países" }, { status: 502 })
  }
}

// Returns [{ name, state_code }]
async function getStates(country) {
  if (!country) return NextResponse.json({ error: "País obrigatório" }, { status: 400 })
  try {
    const res = await fetch(
      `${COUNTRIESNOW}/countries/states/q?country=${encodeURIComponent(country)}`,
      { signal: AbortSignal.timeout(8000) }
    )
    const json = await res.json()
    if (json.error) throw new Error(json.msg)
    const states = (json.data?.states ?? [])
    states.sort((a, b) => a.name.localeCompare(b.name))
    return NextResponse.json(states)
  } catch {
    return NextResponse.json({ error: "Erro ao carregar estados" }, { status: 502 })
  }
}

// Returns string[]
async function getCities(country, state) {
  if (!country || !state) return NextResponse.json({ error: "País e estado obrigatórios" }, { status: 400 })
  try {
    const url = `${COUNTRIESNOW}/countries/state/cities/q?country=${encodeURIComponent(country)}&state=${encodeURIComponent(state)}`
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    const json = await res.json()
    if (json.error) throw new Error(json.msg)
    const cities = (json.data ?? []).sort((a, b) => a.localeCompare(b))
    return NextResponse.json(cities)
  } catch {
    return NextResponse.json({ error: "Erro ao carregar cidades" }, { status: 502 })
  }
}

// Returns { lat, lon, country_code }
async function geocode(city, country) {
  if (!city) return NextResponse.json({ error: "Cidade obrigatória" }, { status: 400 })
  try {
    const res = await fetch(
      `${GEOCODING}/search?name=${encodeURIComponent(city)}&count=10&language=pt`,
      { signal: AbortSignal.timeout(6000) }
    )
    const json = await res.json()
    const results = json.results ?? []

    // Prefer a match in the given country; fall back to first result
    const match =
      results.find(r => r.country?.toLowerCase() === country?.toLowerCase()) ??
      results[0]

    if (!match) return NextResponse.json({ error: "Cidade não encontrada" }, { status: 404 })

    return NextResponse.json({
      lat: match.latitude,
      lon: match.longitude,
      country_code: match.country_code ?? "",
    })
  } catch {
    return NextResponse.json({ error: "Erro ao geocodificar cidade" }, { status: 502 })
  }
}
