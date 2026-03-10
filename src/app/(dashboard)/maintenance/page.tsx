'use client'

import { useEffect, useState } from 'react'
import { getEquipment, getMaintenance, saveMaintenance, saveEquipment, generateId, getAllMaintenanceAlerts, checkMaintenanceAlert } from '@/lib/storage'
import { Equipment, Maintenance, MaintenanceType, MaintenanceStatus } from '@/types'
import { Plus, Search, X, Wrench, AlertTriangle, CheckCircle, Clock, DollarSign, Package, History } from 'lucide-react'

const maintenanceTypes: { value: MaintenanceType; label: string }[] = [
  { value: 'preventivo', label: 'Preventivo' },
  { value: 'correctivo', label: 'Correctivo' },
  { value: 'inspeccion', label: 'Inspección' },
]

const maintenanceStatuses: { value: MaintenanceStatus; label: string }[] = [
  { value: 'completado', label: 'Completado' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_progreso', label: 'En Progreso' },
]

export default function MaintenancePage() {
  const [maintenance, setMaintenance] = useState<Maintenance[]>([])
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<MaintenanceStatus | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    equipmentId: '',
    type: 'preventivo' as MaintenanceType,
    description: '',
    performedBy: '',
    cost: 0,
    hoursAtMaintenance: 0,
    nextMaintenanceDate: '',
    nextMaintenanceHours: 0,
    status: 'completado' as MaintenanceStatus
  })

  useEffect(() => {
    const loadData = () => {
      const m = getMaintenance()
      const e = getEquipment()
      const a = getAllMaintenanceAlerts(e)
      
      setMaintenance(m)
      setEquipment(e)
      setAlerts(a)
    }

    loadData()
    const interval = setInterval(loadData, 5000)
    return () => clearInterval(interval)
  }, [])

  const filteredMaintenance = maintenance.filter(m => {
    const eq = equipment.find(e => e.id === m.equipmentId)
    const matchesSearch = eq?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.performedBy.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || m.status === filterStatus
    return matchesSearch && matchesStatus
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const handleOpenModal = (equipmentId?: string) => {
    const eq = equipmentId ? equipment.find(e => e.id === equipmentId) : null
    setFormData({
      equipmentId: equipmentId || '',
      type: 'preventivo',
      description: '',
      performedBy: '',
      cost: 0,
      hoursAtMaintenance: eq?.accumulatedHours || 0,
      nextMaintenanceDate: '',
      nextMaintenanceHours: eq?.maintenanceIntervalHours || 0,
      status: 'completado'
    })
    setShowModal(true)
  }

  const handleSave = () => {
    const eq = equipment.find(e => e.id === formData.equipmentId)
    if (!eq) return

    const newMaintenance: Maintenance = {
      id: generateId(),
      ...formData,
      nextMaintenanceDate: formData.nextMaintenanceDate ? new Date(formData.nextMaintenanceDate).toISOString() : undefined,
      createdAt: new Date().toISOString()
    }

    const updatedMaintenance = [...maintenance, newMaintenance]
    saveMaintenance(updatedMaintenance)
    setMaintenance(updatedMaintenance)

    if (formData.status === 'completado') {
      const updatedEquipment = equipment.map(e => {
        if (e.id === formData.equipmentId) {
          const newStatus = formData.status === 'completado' && e.status === 'mantenimiento' ? 'disponible' : e.status
          return {
            ...e,
            status: newStatus,
            lastMaintenanceDate: new Date().toISOString(),
            accumulatedHours: formData.hoursAtMaintenance,
            maintenanceIntervalHours: formData.nextMaintenanceHours || e.maintenanceIntervalHours
          }
        }
        return e
      })
      saveEquipment(updatedEquipment)
      setEquipment(updatedEquipment)
    }

    setShowModal(false)
  }

  const handleStartMaintenance = (eq: Equipment) => {
    const updatedEquipment = equipment.map(e => 
      e.id === eq.id ? { ...e, status: 'mantenimiento' as const } : e
    )
    saveEquipment(updatedEquipment)
    setEquipment(updatedEquipment)
    handleOpenModal(eq.id)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatusColor = (status: MaintenanceStatus) => {
    switch (status) {
      case 'completado': return 'bg-emerald-500/20 text-emerald-400'
      case 'pendiente': return 'bg-amber-500/20 text-amber-400'
      case 'en_progreso': return 'bg-blue-500/20 text-blue-400'
    }
  }

  const getTypeColor = (type: MaintenanceType) => {
    switch (type) {
      case 'preventivo': return 'bg-blue-500/20 text-blue-400'
      case 'correctivo': return 'bg-red-500/20 text-red-400'
      case 'inspeccion': return 'bg-purple-500/20 text-purple-400'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Mantenimiento</h1>
          <p className="text-slate-400 mt-1">Control y seguimiento de mantenimiento</p>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-semibold text-white">Equipos que Requieren Mantenimiento</h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className={`rounded-xl p-4 border ${
                  alert.urgency === 'critical'
                    ? 'bg-red-500/10 border-red-500/20'
                    : 'bg-amber-500/10 border-amber-500/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-white">{alert.equipment.name}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {alert.equipment.brand} {alert.equipment.model}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    alert.urgency === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {alert.urgency === 'critical' ? 'Urgente' : 'Próximo'}
                  </span>
                </div>
                
                <div className="mt-3 space-y-1 text-xs text-slate-400">
                  <p>Días desde último mant.: {alert.daysSinceMaintenance}</p>
                  <p>Horas acumuladas: {alert.equipment.accumulatedHours}h</p>
                  {alert.equipment.maintenanceIntervalDays > 0 && (
                    <p>Intervalo: cada {alert.equipment.maintenanceIntervalDays} días</p>
                  )}
                  {alert.equipment.maintenanceIntervalHours > 0 && (
                    <p>Intervalo: cada {alert.equipment.maintenanceIntervalHours} horas</p>
                  )}
                </div>

                <div className="mt-3 p-2 bg-slate-800/50 rounded-lg">
                  <p className="text-xs text-slate-300">{alert.recommendation}</p>
                </div>

                <button
                  onClick={() => handleStartMaintenance(alert.equipment)}
                  className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition-all ${
                    alert.urgency === 'critical'
                      ? 'bg-red-500 hover:bg-red-400 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-900'
                  }`}
                >
                  <Wrench className="w-4 h-4 inline mr-1" />
                  Registrar Mantenimiento
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por equipo, descripción o técnico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as MaintenanceStatus | 'all')}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">Todos los estados</option>
          {maintenanceStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Equipo</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Tipo</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Estado</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Técnico</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Fecha</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Costo</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Horas</th>
              </tr>
            </thead>
            <tbody>
              {filteredMaintenance.map((m) => {
                const eq = equipment.find(e => e.id === m.equipmentId)
                return (
                  <tr key={m.id} className="border-b border-slate-700/50 hover:bg-slate-800/30">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center">
                          <Package className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{eq?.name || 'Equipo no encontrado'}</p>
                          <p className="text-xs text-slate-400">{eq?.brand} {eq?.model}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(m.type)}`}>
                        {maintenanceTypes.find(t => t.value === m.type)?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(m.status)}`}>
                        {maintenanceStatuses.find(s => s.value === m.status)?.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{m.performedBy}</td>
                    <td className="py-3 px-4 text-slate-300">{formatDate(m.createdAt)}</td>
                    <td className="py-3 px-4 text-slate-300">${m.cost.toLocaleString('es-MX')}</td>
                    <td className="py-3 px-4 text-slate-300">{m.hoursAtMaintenance}h</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredMaintenance.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Wrench className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No se encontraron registros de mantenimiento</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white">Registrar Mantenimiento</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Equipo</label>
                <select
                  value={formData.equipmentId}
                  onChange={(e) => {
                    const eq = equipment.find(e2 => e2.id === e.target.value)
                    setFormData({
                      ...formData,
                      equipmentId: e.target.value,
                      hoursAtMaintenance: eq?.accumulatedHours || 0
                    })
                  }}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  required
                >
                  <option value="">Seleccionar equipo...</option>
                  {equipment.map(e => (
                    <option key={e.id} value={e.id}>{e.name} - {e.brand} {e.model}</option>
                  ))}
                </select>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Tipo de Mantenimiento</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as MaintenanceType })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    {maintenanceTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as MaintenanceStatus })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    {maintenanceStatuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Realizado Por</label>
                  <input
                    type="text"
                    value={formData.performedBy}
                    onChange={(e) => setFormData({ ...formData, performedBy: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Costo ($)</label>
                  <input
                    type="number"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Horas del Equipo</label>
                  <input
                    type="number"
                    value={formData.hoursAtMaintenance}
                    onChange={(e) => setFormData({ ...formData, hoursAtMaintenance: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Próximo Mant. (Fecha)</label>
                  <input
                    type="date"
                    value={formData.nextMaintenanceDate}
                    onChange={(e) => setFormData({ ...formData, nextMaintenanceDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Próximo Mant. (Horas)</label>
                  <input
                    type="number"
                    value={formData.nextMaintenanceHours}
                    onChange={(e) => setFormData({ ...formData, nextMaintenanceHours: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Descripción</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white h-24 resize-none"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-slate-700">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-medium rounded-lg transition-all"
              >
                Registrar Mantenimiento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
