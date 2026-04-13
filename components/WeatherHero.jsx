'use client'

import { Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle, CloudFog, Zap, CloudSun, MapPin, Clock } from 'lucide-react'

function WeatherIcon({ code, className }) {
  if (code === 0) return <Sun className={className} />
  if (code <= 2) return <CloudSun className={className} />
  if (code <= 3) return <Cloud className={className} />
  if (code <= 48) return <CloudFog className={className} />
  if (code <= 65) return <CloudRain className={className} />
  if (code <= 75) return <CloudSnow className={className} />
  if (code <= 82) return <CloudDrizzle className={className} />
  return <Zap className={className} />
}

function getGradient(temp) {
  if (temp < 15) return 'from-indigo-400 to-purple-500'
  if (temp < 25) return 'from-teal-400 to-cyan-500'
  if (temp < 35) return 'from-orange-400 to-amber-300'
  return 'from-red-500 to-orange-400'
}

function Skeleton() {
  return (
    <div className="rounded-3xl bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse min-h-48 p-7">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <div className="h-7 w-40 bg-white/40 rounded-lg" />
          <div className="h-4 w-24 bg-white/30 rounded-lg" />
          <div className="h-4 w-32 bg-white/30 rounded-lg mt-6" />
        </div>
        <div className="text-right space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-white/30 ml-auto" />
          <div className="h-16 w-28 bg-white/40 rounded-xl mt-4" />
        </div>
      </div>
    </div>
  )
}

export default function WeatherHero({ data, loading }) {
  if (loading || !data) return <Skeleton />

  const { nome, pais, temperatura, condicao, weatherCode, horaLocal } = data
  const gradient = getGradient(temperatura)

  return (
    <div className={`rounded-3xl bg-gradient-to-br ${gradient} min-h-48 p-7 text-white shadow-lg overflow-hidden relative`}>
      {/* Decorative circle */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />

      <div className="relative flex items-start justify-between gap-4">
        {/* Left: location + condition + time */}
        <div className="flex flex-col justify-between min-h-32">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 opacity-80" />
              <span className="text-base font-semibold opacity-90">{pais}</span>
            </div>
            <h2 className="text-2xl font-bold leading-tight tracking-tight">{nome}</h2>
          </div>

          <div className="mt-6 space-y-1">
            <p className="text-sm font-medium opacity-80">{condicao}</p>
            <div className="flex items-center gap-1.5 text-xs opacity-70">
              <Clock className="w-3.5 h-3.5" />
              <span>{horaLocal} (horário local)</span>
            </div>
          </div>
        </div>

        {/* Right: icon + temperature */}
        <div className="flex flex-col items-end gap-3 shrink-0">
          <WeatherIcon code={weatherCode} className="w-14 h-14 opacity-90" />
          <div className="flex items-start leading-none">
            <span className="text-7xl font-bold tracking-tighter">
              {Math.round(temperatura)}
            </span>
            <span className="text-3xl font-light mt-2 ml-1">°C</span>
          </div>
        </div>
      </div>
    </div>
  )
}
