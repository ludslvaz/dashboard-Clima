'use client'

import { useCallback, useEffect, useState } from 'react'
import { Cloud, AlertCircle } from 'lucide-react'
import LocationSelector from '@/components/LocationSelector'
import WeatherHero from '@/components/WeatherHero'
import WeatherMetrics from '@/components/WeatherMetrics'
import WeekForecast from '@/components/WeekForecast'
import TemperatureChart from '@/components/TemperatureChart'

// Pre-known coords for São Luís so the hero loads instantly on first render
const DEFAULT_CITY = { nome: 'São Luís', pais: 'BR', lat: -2.53, lon: -44.30 }

export default function Home() {
  const [dados, setDados] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  const fetchWeather = useCallback(
    async ({ lat, lon, nome, pais }: { lat: number; lon: number; nome: string; pais: string }) => {
      setLoading(true)
      setErro(null)
      try {
        const params = new URLSearchParams({ lat: String(lat), lon: String(lon), nome, pais })
        const res  = await fetch(`/api/clima?${params}`)
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        setDados(data)
      } catch (err) {
        setErro(err instanceof Error ? err.message : 'Não foi possível carregar os dados')
        setDados(null)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  // Instant load: fetch default city with pre-known coords while
  // LocationSelector is still loading its dropdowns in the background
  useEffect(() => {
    fetchWeather(DEFAULT_CITY)
  }, [fetchWeather])

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">

          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center">
              <Cloud className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-lg tracking-tight leading-none">
              Clima
            </span>
          </div>

          {/* Location cascade */}
          <LocationSelector onLocationSelect={fetchWeather} />
        </div>
      </header>

      {/* ── Main content ────────────────────────────────────────────────── */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-4">

        {/* Error banner */}
        {erro && !loading && (
          <div className="flex items-center gap-3 rounded-2xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-600">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <WeatherHero     data={dados}                   loading={loading} />
        <WeatherMetrics  data={dados}                   loading={loading} />
        <WeekForecast    previsao={dados?.previsao7dias as never} loading={loading} />
        <TemperatureChart historico={dados?.historico24h as never} loading={loading} />
      </main>
    </div>
  )
}
