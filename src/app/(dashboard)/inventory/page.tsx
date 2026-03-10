'use client'

import { useEffect, useState } from 'react'
import { getEquipment, saveEquipment, generateId, checkMaintenanceAlert } from '@/lib/storage'
import { Equipment, EquipmentCategory, EquipmentStatus } from '@/types'
import { Plus, Search, Edit2, Trash2, X, Package, AlertTriangle, Clock, Gauge } from 'lucide-react'

const categories: { value: EquipmentCategory; label: string }[] = [
  { value: 'compactadora', label: 'Compactadora' },
  { value: 'allanadora', label: 'Allanadora' },
  { value: 'mezcladora', label: 'Mezcladora' },
  { value: 'plataforma', label: 'Plataforma' },
  { value: 'otro', label: 'Otro' },
]

const statuses: { value: EquipmentStatus; label: string }[] = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'en_renta', label: 'En Renta' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'fuera_servicio', label: 'Fuera de Servicio' },
]

export default function InventoryPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<EquipmentStatus | 'all'>('all')
  const [filterCategory, setFilterCategory] = useState<EquipmentCategory | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    category: 'compactadora' as EquipmentCategory,
    brand: '',
    model: '',
    serialNumber: '',
    status: 'disponible' as EquipmentStatus,
    lastMaintenanceDate: new Date().toISOString().split('T')[0],
    accumulatedHours: 0,
    maintenanceIntervalDays: 7,
    maintenanceIntervalHours: 200,
    dailyRate: 0
  })

  useEffect(() => {
    setEquipment(getEquipment())
  }, [])

  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || eq.status === filterStatus
    const matchesCategory = filterCategory === 'all' || eq.category === filterCategory
    return matchesSearch && matchesStatus && matchesCategory
  })

  const handleOpenModal = (eq?: Equipment) => {
    if (eq) {
      setEditingEquipment(eq)
      setFormData({
        name: eq.name,
        category: eq.category,
        brand: eq.brand,
        model: eq.model,
        serialNumber: eq.serialNumber,
        status: eq.status,
        lastMaintenanceDate: eq.lastMaintenanceDate.split('T')[0],
        accumulatedHours: eq.accumulatedHours,
        maintenanceIntervalDays: eq.maintenanceIntervalDays,
        maintenanceIntervalHours: eq.maintenanceIntervalHours,
        dailyRate: eq.dailyRate
      })
    } else {
      setEditingEquipment(null)
      setFormData({
        name: '',
        category: 'compactadora',
        brand: '',
        model: '',
        serialNumber: '',
        status: 'disponible',
        lastMaintenanceDate: new Date().toISOString().split('T')[0],
        accumulatedHours: 0,
        maintenanceIntervalDays: 7,
        maintenanceIntervalHours: 200,
        dailyRate: 0
      })
    }
    setShowModal(true)
  }

  const handleSave = () => {
    const newEquipment: Equipment = {
      id: editingEquipment?.id || generateId(),
      ...formData,
      lastMaintenanceDate: new Date(formData.lastMaintenanceDate).toISOString(),
      createdAt: editingEquipment?.createdAt || new Date().toISOString()
    }

    let updatedEquipment: Equipment[]
    if (editingEquipment) {
      updatedEquipment = equipment.map(eq => eq.id === editingEquipment.id ? newEquipment : eq)
    } else {
      updatedEquipment = [...equipment, newEquipment]
    }

    saveEquipment(updatedEquipment)
    setEquipment(updatedEquipment)
    setShowModal(false)
  }

  const handleDelete = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este equipo?')) {
      const updatedEquipment = equipment.filter(eq => eq.id !== id)
      saveEquipment(updatedEquipment)
      setEquipment(updatedEquipment)
    }
  }

  const getStatusColor = (status: EquipmentStatus) => {
    switch (status) {
      case 'disponible': return 'bg-emerald-500/20 text-emerald-400'
      case 'en_renta': return 'bg-blue-500/20 text-blue-400'
      case 'mantenimiento': return 'bg-amber-500/20 text-amber-400'
      case 'fuera_servicio': return 'bg-red-500/20 text-red-400'
    }
  }

  const getAlertStatus = (eq: Equipment) => {
    return checkMaintenanceAlert(eq)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Inventario</h1>
          <p className="text-slate-400 mt-1">{equipment.length} equipos registrados</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-medium rounded-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          Agregar Equipo
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, marca o número de serie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as EquipmentStatus | 'all')}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">Todos los estados</option>
          {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as EquipmentCategory | 'all')}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">Todas las categorías</option>
          {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Equipo</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Categoría</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Estado</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Horas</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Últ. Mant.</th>
              <th className="text-left py-3 px-4 text-slate-400 font-medium">Alerta</th>
              <th className="text-right py-3 px-4 text-slate-400 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredEquipment.map((eq) => {
              const alert = getAlertStatus(eq)
              return (
                <tr key={eq.id} className="border-b border-slate-700/50 hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-slate-400" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{eq.name}</p>
                        <p className="text-xs text-slate-400">{eq.brand} {eq.model}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300 capitalize">
                    {categories.find(c => c.value === eq.category)?.label}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(eq.status)}`}>
                      {statuses.find(s => s.value === eq.status)?.label}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1 text-slate-300">
                      <Gauge className="w-4 h-4" />
                      {eq.accumulatedHours}h
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {formatDate(eq.lastMaintenanceDate)}
                  </td>
                  <td className="py-3 px-4">
                    {alert ? (
                      <div className={`flex items-center gap-1 text-xs ${alert.urgency === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                        <AlertTriangle className="w-4 h-4" />
                        {alert.urgency === 'critical' ? 'Urgente' : 'Próximo'}
                      </div>
                    ) : (
                      <span className="text-xs text-emerald-400">OK</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenModal(eq)}
                        className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(eq.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filteredEquipment.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No se encontraron equipos</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white">
                {editingEquipment ? 'Editar Equipo' : 'Nuevo Equipo'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Categoría</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as EquipmentCategory })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Marca</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Modelo</label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Número de Serie</label>
                  <input
                    type="text"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Estado</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as EquipmentStatus })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  >
                    {statuses.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Tarifa Diaria ($)</label>
                  <input
                    type="number"
                    value={formData.dailyRate}
                    onChange={(e) => setFormData({ ...formData, dailyRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Horas Acumuladas</label>
                  <input
                    type="number"
                    value={formData.accumulatedHours}
                    onChange={(e) => setFormData({ ...formData, accumulatedHours: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Último Mantenimiento</label>
                  <input
                    type="date"
                    value={formData.lastMaintenanceDate}
                    onChange={(e) => setFormData({ ...formData, lastMaintenanceDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Intervalo Mant. (Días)</label>
                  <input
                    type="number"
                    value={formData.maintenanceIntervalDays}
                    onChange={(e) => setFormData({ ...formData, maintenanceIntervalDays: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Intervalo Mant. (Horas)</label>
                  <input
                    type="number"
                    value={formData.maintenanceIntervalHours}
                    onChange={(e) => setFormData({ ...formData, maintenanceIntervalHours: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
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
                {editingEquipment ? 'Guardar Cambios' : 'Crear Equipo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
