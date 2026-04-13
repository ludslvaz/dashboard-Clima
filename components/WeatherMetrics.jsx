'use client'

import { Droplets, Wind, Eye, Thermometer } from 'lucide-react'

function MetricCard({ icon: Icon, label, value, unit, loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 animate-pulse">
        <div className="w-8 h-8 rounded-xl bg-gray-200 mb-3" />
        <div className="h-3 w-16 bg-gray-200 rounded mb-2" />
        <div className="h-6 w-20 bg-gray-200 rounded" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-50 mb-3">
        <Icon className="w-5 h-5 text-gray-500" />
      </div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-800">
        {value ?? '—'}
        {value != null && <span className="text-sm font-medium text-gray-500 ml-1">{unit}</span>}
      </p>
    </div>
  )
}

export default function WeatherMetrics({ data, loading }) {
  const metrics = [
    {
      icon: Droplets,
      label: 'Umidade',
      value: data ? Math.round(data.umidade) : null,
      unit: '%',
    },
    {
      icon: Wind,
      label: 'Vento',
      value: data ? data.vento.toFixed(1) : null,
      unit: 'km/h',
    },
    {
      icon: Eye,
      label: 'Visibilidade',
      value: data?.visibilidade ?? null,
      unit: 'km',
    },
    {
      icon: Thermometer,
      label: 'Sensação',
      value: data ? Math.round(data.sensacaoTermica) : null,
      unit: '°C',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map(m => (
        <MetricCard key={m.label} {...m} loading={loading || !data} />
      ))}
    </div>
  )
}
