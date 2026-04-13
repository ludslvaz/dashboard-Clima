'use client'

import { Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle, CloudFog, Zap, CloudSun } from 'lucide-react'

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

function DayCard({ dia, weatherCode, tempMax, tempMin, isToday, loading }) {
  if (loading) {
    return (
      <div className="flex-1 min-w-0 bg-white rounded-2xl border border-gray-100 shadow-sm p-3 flex flex-col items-center gap-2 animate-pulse">
        <div className="h-3 w-8 bg-gray-200 rounded" />
        <div className="w-6 h-6 rounded-full bg-gray-200" />
        <div className="h-4 w-6 bg-gray-200 rounded" />
        <div className="h-3 w-6 bg-gray-200 rounded" />
      </div>
    )
  }

  return (
    <div className={`flex-1 min-w-0 rounded-2xl border p-3 flex flex-col items-center gap-1.5 transition-colors ${
      isToday
        ? 'bg-gray-800 border-gray-700 text-white'
        : 'bg-white border-gray-100 shadow-sm text-gray-700'
    }`}>
      <span className={`text-xs font-semibold uppercase tracking-wide ${isToday ? 'text-gray-300' : 'text-gray-400'}`}>
        {dia}
      </span>
      <WeatherIcon
        code={weatherCode}
        className={`w-5 h-5 ${isToday ? 'text-white' : 'text-gray-500'}`}
      />
      <span className={`text-sm font-bold ${isToday ? 'text-white' : 'text-gray-800'}`}>
        {tempMax}°
      </span>
      <span className={`text-xs ${isToday ? 'text-gray-400' : 'text-gray-400'}`}>
        {tempMin}°
      </span>
    </div>
  )
}

export default function WeekForecast({ previsao, loading }) {
  const placeholders = Array(7).fill(null)
  const days = previsao ?? placeholders

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
        Próximos 7 dias
      </h3>
      <div className="flex gap-2">
        {days.map((day, i) => (
          <DayCard
            key={i}
            dia={day?.dia ?? ''}
            weatherCode={day?.weatherCode ?? 0}
            tempMax={day?.tempMax ?? 0}
            tempMin={day?.tempMin ?? 0}
            isToday={i === 0}
            loading={loading || !previsao}
          />
        ))}
      </div>
    </div>
  )
}
