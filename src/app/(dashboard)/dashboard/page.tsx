'use client'

import { useEffect, useState } from 'react'
import { Package, ClipboardList, Wrench, TrendingUp, AlertTriangle, CheckCircle, Clock, WrenchIcon } from 'lucide-react'
import { getEquipment, getRentals, getAllMaintenanceAlerts, getRentalsThisMonth } from '@/lib/storage'
import { Equipment, Rental, MaintenanceAlert } from '@/types'
import Link from 'next/link'

export default function DashboardPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [rentals, setRentals] = useState<Rental[]>([])
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([])
  const [rentasMes, setRentasMes] = useState(0)

  useEffect(() => {
    const loadData = () => {
      const eq = getEquipment()
      const rt = getRentals()
      const al = getAllMaintenanceAlerts(eq)
      const rm = getRentalsThisMonth()
      
      setEquipment(eq)
      setRentals(rt)
      setAlerts(al)
      setRentasMes(rm.length)
    }

    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  const available = equipment.filter(e => e.status === 'disponible').length
  const inRent = equipment.filter(e => e.status === 'en_renta').length
  const inMaintenance = equipment.filter(e => e.status === 'mantenimiento').length

  const stats = [
    {
      label: 'Equipos Disponibles',
      value: available,
      icon: CheckCircle,
      color: 'emerald',
      bgColor: 'emerald-500/10',
      borderColor: 'emerald-500/20'
    },
    {
      label: 'Equipos en Renta',
      value: inRent,
      icon: ClipboardList,
      color: 'blue',
      bgColor: 'blue-500/10',
      borderColor: 'blue-500/20'
    },
    {
      label: 'En Mantenimiento',
      value: inMaintenance,
      icon: Wrench,
      color: 'amber',
      bgColor: 'amber-500/10',
      borderColor: 'amber-500/20'
    },
    {
      label: 'Rentas del Mes',
      value:rentasMes,
      icon: TrendingUp,
      color: 'purple',
      bgColor: 'purple-500/10',
      borderColor: 'purple-500/20'
    }
  ]

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      compactadora: 'Compactadora',
      allanadora: 'Allanadora',
      mezcladora: 'Mezcladora',
      plataforma: 'Plataforma',
      otro: 'Otro'
    }
    return labels[category] || category
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Resumen de tu flota de equipos</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`bg-slate-800/50 border ${stat.borderColor} rounded-xl p-6`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm">{stat.label}</p>
                <p className={`text-3xl font-bold text-${stat.color}-500 mt-1`}>{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-500`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {alerts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-white">Alertas de Mantenimiento</h2>
          </div>
          
          <div className="grid gap-4">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className={`rounded-xl p-4 border ${
                  alert.urgency === 'critical'
                    ? 'bg-red-500/10 border-red-500/20'
                    : 'bg-amber-500/10 border-amber-500/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    alert.urgency === 'critical' ? 'bg-red-500/20' : 'bg-amber-500/20'
                  }`}>
                    <WrenchIcon className={`w-5 h-5 ${
                      alert.urgency === 'critical' ? 'text-red-500' : 'text-amber-500'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-white">{alert.equipment.name}</h3>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-700 text-slate-300">
                        {getCategoryLabel(alert.equipment.category)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mt-1">{alert.recommendation}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Último mantenimiento: {formatDate(alert.equipment.lastMaintenanceDate)}
                      </span>
                      <span>{alert.equipment.accumulatedHours} horas acumuladas</span>
                      {alert.equipment.maintenanceIntervalDays > 0 && (
                        <span>Intervalo: cada {alert.equipment.maintenanceIntervalDays} días</span>
                      )}
                      {alert.equipment.maintenanceIntervalHours > 0 && (
                        <span> / cada {alert.equipment.maintenanceIntervalHours} horas</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Equipos Recientes</h2>
            <Link href="/inventory" className="text-sm text-amber-500 hover:text-amber-400">
              Ver todos
            </Link>
          </div>
          <div className="space-y-3">
            {equipment.slice(0, 5).map((eq) => (
              <div key={eq.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                <div>
                  <p className="font-medium text-white">{eq.name}</p>
                  <p className="text-xs text-slate-400">{eq.brand} {eq.model}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  eq.status === 'disponible' ? 'bg-emerald-500/20 text-emerald-400' :
                  eq.status === 'en_renta' ? 'bg-blue-500/20 text-blue-400' :
                  eq.status === 'mantenimiento' ? 'bg-amber-500/20 text-amber-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {eq.status === 'disponible' ? 'Disponible' :
                   eq.status === 'en_renta' ? 'En Renta' :
                   eq.status === 'mantenimiento' ? 'Mantenimiento' :
                   'Fuera de Servicio'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Rentas Activas</h2>
            <Link href="/rentals" className="text-sm text-amber-500 hover:text-amber-400">
              Ver todas
            </Link>
          </div>
          <div className="space-y-3">
            {rentals.filter(r => r.status === 'activa').length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">No hay rentas activas</p>
            ) : (
              rentals.filter(r => r.status === 'activa').map((rental) => {
                const eq = equipment.find(e => e.id === rental.equipmentId)
                return (
                  <div key={rental.id} className="p-3 bg-slate-900/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-white">{rental.clientName}</p>
                      <span className="px-2 py-1 rounded text-xs font-medium bg-blue-500/20 text-blue-400">
                        Activa
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mt-1">{eq?.name || 'Equipo no encontrado'}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(rental.startDate)} - {formatDate(rental.endDate)}
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
