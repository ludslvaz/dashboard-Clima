'use client'

import { Thermometer, Droplets, Wind, MapPin } from 'lucide-react'

function getTempTheme(temp) {
  if (temp < 15) return {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    border: 'border-blue-200',
    badge: 'bg-blue-200 text-blue-800',
    bar: 'bg-blue-400',
    label: 'Frio',
  }
  if (temp < 25) return {
    bg: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-200',
    badge: 'bg-green-200 text-green-800',
    bar: 'bg-green-400',
    label: 'Agradável',
  }
  if (temp < 35) return {
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-200',
    badge: 'bg-orange-200 text-orange-800',
    bar: 'bg-orange-400',
    label: 'Quente',
  }
  return {
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-200',
    badge: 'bg-red-200 text-red-800',
    bar: 'bg-red-400',
    label: 'Muito quente',
  }
}

function Skeleton() {
  return (
    <div className="rounded-2xl shadow-lg p-6 bg-gray-100 border border-gray-200 animate-pulse">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-5 h-5 rounded-full bg-gray-300" />
        <div className="h-5 bg-gray-300 rounded-md w-36" />
      </div>
      <div className="h-16 bg-gray-300 rounded-xl w-40 mb-6" />
      <div className="flex gap-6">
        <div className="h-5 bg-gray-300 rounded-md w-20" />
        <div className="h-5 bg-gray-300 rounded-md w-24" />
        <div className="h-5 bg-gray-300 rounded-md w-20" />
      </div>
    </div>
  )
}

export default function WeatherCard({ nome, temperatura, umidade, vento, loading }) {
  if (loading) return <Skeleton />

  const theme = getTempTheme(temperatura)

  return (
    <div className={`rounded-2xl shadow-lg p-6 ${theme.bg} border ${theme.border} transition-all duration-300`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`flex items-center gap-2 ${theme.text}`}>
          <MapPin className="w-5 h-5 shrink-0" />
          <span className="font-semibold text-lg leading-tight">{nome}</span>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${theme.badge} shrink-0 ml-2`}>
          {theme.label}
        </span>
      </div>

      <div className={`flex items-end gap-2 mb-6 ${theme.text}`}>
        <Thermometer className="w-8 h-8 mb-1 shrink-0" />
        <span className="text-6xl font-bold tracking-tight leading-none">
          {temperatura.toFixed(1)}
        </span>
        <span className="text-2xl font-medium mb-1">°C</span>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <div className={`flex items-center gap-2 ${theme.text}`}>
          <Droplets className="w-5 h-5" />
          <div>
            <span className="font-semibold">{umidade.toFixed(0)}%</span>
            <span className="text-xs ml-1 opacity-70">umidade</span>
          </div>
        </div>
        <div className={`flex items-center gap-2 ${theme.text}`}>
          <Wind className="w-5 h-5" />
          <div>
            <span className="font-semibold">{vento.toFixed(1)}</span>
            <span className="text-xs ml-1 opacity-70">km/h</span>
          </div>
        </div>
      </div>
    </div>
  )
}
