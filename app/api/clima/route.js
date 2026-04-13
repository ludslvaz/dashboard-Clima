import { NextResponse } from "next/server"

const CONDITION_MAP = {
  0: "Céu Limpo",
  1: "Principalmente Limpo",
  2: "Parcialmente Nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Neblina com Geada",
  51: "Garoa Leve",
  53: "Garoa Moderada",
  55: "Garoa Densa",
  61: "Chuva Leve",
  63: "Chuva Moderada",
  65: "Chuva Forte",
  71: "Neve Leve",
  73: "Neve Moderada",
  75: "Neve Forte",
  80: "Pancadas Leves",
  81: "Pancadas Moderadas",
  82: "Pancadas Fortes",
  95: "Tempestade",
  96: "Tempestade com Granizo",
  99: "Tempestade Forte",
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")
  const nome = searchParams.get("nome") ?? "Cidade"
  const pais = searchParams.get("pais") ?? ""

  if (!lat || !lon) {
    return NextResponse.json({ error: "Coordenadas inválidas" }, { status: 400 })
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,apparent_temperature,weather_code,visibility` +
      `&hourly=temperature_2m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto&forecast_days=7`

    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw new Error("Open-Meteo error")

    const data = await res.json()
    return NextResponse.json(normalize(data, nome, pais))
  } catch {
    return NextResponse.json(
      { error: "Não foi possível carregar os dados meteorológicos" },
      { status: 502 }
    )
  }
}

function normalize(data, nome, pais) {
  const { current, hourly, daily } = data

  // Find current hour index: truncate current.time to "YYYY-MM-DDTHH:00"
  // (hourly entries are on the hour; current.time may be e.g. "T14:30")
  const currentHourStr = current.time.slice(0, 14) + '00'
  let currentHourIdx = hourly.time.indexOf(currentHourStr)
  if (currentHourIdx < 0) {
    // fallback: pick the last available hour before current time
    currentHourIdx = hourly.time.findLastIndex(t => t <= current.time.slice(0, 16))
    if (currentHourIdx < 0) currentHourIdx = 0
  }

  // 24h history up to and including the current hour
  const histStart = Math.max(0, currentHourIdx - 23)
  const historico24h = []
  for (let i = histStart; i <= currentHourIdx; i++) {
    historico24h.push({
      hora: hourly.time[i].slice(11, 16),
      temp: hourly.temperature_2m[i],
    })
  }

  // 7-day forecast
  const DAYS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
  const previsao7dias = daily.time.map((dateStr, i) => {
    // Parse as local date by appending noon to avoid timezone-shift issues
    const date = new Date(dateStr + "T12:00:00")
    return {
      dia: i === 0 ? "Hoje" : DAYS_PT[date.getDay()],
      data: dateStr,
      weatherCode: daily.weather_code[i],
      tempMax: Math.round(daily.temperature_2m_max[i]),
      tempMin: Math.round(daily.temperature_2m_min[i]),
    }
  })

  const visRaw = current.visibility
  const visibilidade = visRaw != null ? (visRaw / 1000).toFixed(1) : null

  return {
    nome,
    pais,
    temperatura: current.temperature_2m,
    sensacaoTermica: current.apparent_temperature,
    umidade: current.relative_humidity_2m,
    vento: current.wind_speed_10m,
    visibilidade,
    weatherCode: current.weather_code,
    condicao: CONDITION_MAP[current.weather_code] ?? "Condição Desconhecida",
    horaLocal: current.time.slice(11, 16),
    historico24h,
    previsao7dias,
  }
}
