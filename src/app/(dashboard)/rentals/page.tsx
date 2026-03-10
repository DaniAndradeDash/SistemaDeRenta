'use client'

import { useEffect, useState } from 'react'
import { getEquipment, getRentals, saveRentals, saveEquipment, generateId, checkMaintenanceAlert } from '@/lib/storage'
import { Equipment, Rental, RentalStatus } from '@/types'
import { Plus, Search, X, ClipboardList, AlertTriangle, CheckCircle, Clock, User, MapPin } from 'lucide-react'

const statusOptions: { value: RentalStatus; label: string; color: string }[] = [
  { value: 'activa', label: 'Activa', color: 'blue' },
  { value: 'completada', label: 'Completada', color: 'emerald' },
  { value: 'cancelada', label: 'Cancelada', color: 'red' },
]

export default function RentalsPage() {
  const [rentals, setRentals] = useState<Rental[]>([])
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<RentalStatus | 'all'>('all')
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null)
  const [formData, setFormData] = useState({
    equipmentId: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    startDate: '',
    endDate: '',
    estimatedHours: 0,
    workSite: '',
    notes: ''
  })

  useEffect(() => {
    setRentals(getRentals())
    setEquipment(getEquipment())
  }, [])

  const availableEquipment = equipment.filter(e => e.status === 'disponible')

  const filteredRentals = rentals.filter(r => {
    const eq = equipment.find(e => e.id === r.equipmentId)
    const matchesSearch = r.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq?.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      r.workSite.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const handleOpenModal = (rental?: Rental) => {
    if (rental) {
      setFormData({
        equipmentId: rental.equipmentId,
        clientName: rental.clientName,
        clientPhone: rental.clientPhone,
        clientEmail: rental.clientEmail,
        startDate: rental.startDate.split('T')[0],
        endDate: rental.endDate.split('T')[0],
        estimatedHours: rental.estimatedHours,
        workSite: rental.workSite,
        notes: rental.notes || ''
      })
      setSelectedRental(rental)
    } else {
      setFormData({
        equipmentId: '',
        clientName: '',
        clientPhone: '',
        clientEmail: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        estimatedHours: 0,
        workSite: '',
        notes: ''
      })
      setSelectedRental(null)
    }
    setShowModal(true)
  }

  const handleSave = () => {
    const eq = equipment.find(e => e.id === formData.equipmentId)
    if (!eq) return

    const newRental: Rental = {
      id: selectedRental?.id || generateId(),
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
      status: 'activa',
      createdAt: selectedRental?.createdAt || new Date().toISOString()
    }

    let updatedRentals: Rental[]
    let updatedEquipment: Equipment[]

    if (selectedRental) {
      updatedRentals = rentals.map(r => r.id === selectedRental.id ? newRental : r)
      if (selectedRental.equipmentId !== formData.equipmentId) {
        updatedEquipment = equipment.map(e => {
          if (e.id === selectedRental.equipmentId) return { ...e, status: 'disponible' as const }
          if (e.id === formData.equipmentId) return { ...e, status: 'en_renta' as const }
          return e
        })
      } else {
        updatedEquipment = equipment
      }
    } else {
      updatedRentals = [...rentals, newRental]
      updatedEquipment = equipment.map(e => 
        e.id === formData.equipmentId ? { ...e, status: 'en_renta' as const } : e
      )
    }

    saveRentals(updatedRentals)
    saveEquipment(updatedEquipment)
    setRentals(updatedRentals)
    setEquipment(updatedEquipment)
    setShowModal(false)
  }

  const handleCompleteRental = (rental: Rental) => {
    const updatedRentals = rentals.map(r => 
      r.id === rental.id ? { ...r, status: 'completada' as const, actualEndDate: new Date().toISOString() } : r
    )
    
    const updatedEquipment = equipment.map(e => 
      e.id === rental.equipmentId ? { ...e, status: 'disponible' as const } : e
    )

    saveRentals(updatedRentals)
    saveEquipment(updatedEquipment)
    setRentals(updatedRentals)
    setEquipment(updatedEquipment)
  }

  const handleCancelRental = (rental: Rental) => {
    if (!confirm('¿Estás seguro de cancelar esta renta?')) return

    const updatedRentals = rentals.map(r => 
      r.id === rental.id ? { ...r, status: 'cancelada' as const } : r
    )
    
    const updatedEquipment = equipment.map(e => 
      e.id === rental.equipmentId ? { ...e, status: 'disponible' as const } : e
    )

    saveRentals(updatedRentals)
    saveEquipment(updatedEquipment)
    setRentals(updatedRentals)
    setEquipment(updatedEquipment)
  }

  const handleShowDetails = (rental: Rental) => {
    setSelectedRental(rental)
    setShowDetailModal(true)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatusColor = (status: RentalStatus) => {
    switch (status) {
      case 'activa': return 'bg-blue-500/20 text-blue-400'
      case 'completada': return 'bg-emerald-500/20 text-emerald-400'
      case 'cancelada': return 'bg-red-500/20 text-red-400'
    }
  }

  const checkRentalMaintenance = (rental: Rental) => {
    const eq = equipment.find(e => e.id === rental.equipmentId)
    if (!eq) return null
    return checkMaintenanceAlert(eq)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Rentas</h1>
          <p className="text-slate-400 mt-1">{rentals.length} rentals registradas</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-medium rounded-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          Nueva Renta
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por cliente, equipo o obra..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as RentalStatus | 'all')}
          className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="all">Todos los estados</option>
          {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="grid gap-4">
        {filteredRentals.map((rental) => {
          const eq = equipment.find(e => e.id === rental.equipmentId)
          const alert = checkRentalMaintenance(rental)
          
          return (
            <div
              key={rental.id}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-lg font-semibold text-white">{rental.clientName}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(rental.status)}`}>
                      {statusOptions.find(s => s.value === rental.status)?.label}
                    </span>
                    {alert && rental.status === 'activa' && (
                      <span className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${alert.urgency === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                        <AlertTriangle className="w-3 h-3" />
                        Mantenimiento {alert.urgency === 'critical' ? 'Urgente' : 'Próximo'}
                      </span>
                    )}
                  </div>
                  
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                    <div className="flex items-center gap-2 text-slate-300">
                      <ClipboardList className="w-4 h-4 text-slate-400" />
                      <span>{eq?.name || 'Equipo no encontrado'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>{rental.clientPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span>{rental.workSite}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{formatDate(rental.startDate)} - {formatDate(rental.endDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <span>{rental.estimatedHours} horas estimadas</span>
                    </div>
                  </div>

                  {alert && rental.status === 'activa' && (
                    <div className={`mt-3 p-3 rounded-lg ${alert.urgency === 'critical' ? 'bg-red-500/10 border border-red-500/20' : 'bg-amber-500/10 border border-amber-500/20'}`}>
                      <p className={`text-sm ${alert.urgency === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                        <AlertTriangle className="w-4 h-4 inline mr-1" />
                        {alert.recommendation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShowDetails(rental)}
                    className="px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                  >
                    Ver Detalles
                  </button>
                  {rental.status === 'activa' && (
                    <>
                      <button
                        onClick={() => handleCompleteRental(rental)}
                        className="flex items-center gap-1 px-3 py-2 text-sm text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-all"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Completar
                      </button>
                      <button
                        onClick={() => handleCancelRental(rental)}
                        className="px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        Cancelar
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {filteredRentals.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No se encontraron rentas</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white">
                {selectedRental ? 'Editar Renta' : 'Nueva Renta'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Equipo</label>
                <select
                  value={formData.equipmentId}
                  onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  required
                >
                  <option value="">Seleccionar equipo...</option>
                  {availableEquipment.map(e => (
                    <option key={e.id} value={e.id}>{e.name} - {e.brand} {e.model}</option>
                  ))}
                </select>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Nombre del Cliente</label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Teléfono</label>
                  <input
                    type="tel"
                    value={formData.clientPhone}
                    onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Horas Estimadas</label>
                  <input
                    type="number"
                    value={formData.estimatedHours}
                    onChange={(e) => setFormData({ ...formData, estimatedHours: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Fecha Inicio</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Fecha Fin</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Obra / Dirección</label>
                <input
                  type="text"
                  value={formData.workSite}
                  onChange={(e) => setFormData({ ...formData, workSite: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white h-20 resize-none"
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
                {selectedRental ? 'Guardar Cambios' : 'Crear Renta'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetailModal && selectedRental && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl w-full max-w-2xl">
            <div className="flex items-center justify-between p-6 border-b border-slate-700">
              <h2 className="text-xl font-semibold text-white">Detalles de Renta</h2>
              <button onClick={() => setShowDetailModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {(() => {
                const eq = equipment.find(e => e.id === selectedRental.equipmentId)
                const alert = checkRentalMaintenance(selectedRental)
                return (
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-slate-400">Cliente</p>
                        <p className="text-white font-medium">{selectedRental.clientName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Teléfono</p>
                        <p className="text-white font-medium">{selectedRental.clientPhone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Email</p>
                        <p className="text-white font-medium">{selectedRental.clientEmail || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Estado</p>
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedRental.status)}`}>
                          {statusOptions.find(s => s.value === selectedRental.status)?.label}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Equipo</p>
                        <p className="text-white font-medium">{eq?.name || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Marca/Modelo</p>
                        <p className="text-white font-medium">{eq ? `${eq.brand} ${eq.model}` : 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Fecha Inicio</p>
                        <p className="text-white font-medium">{formatDate(selectedRental.startDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Fecha Fin</p>
                        <p className="text-white font-medium">{formatDate(selectedRental.endDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Horas Estimadas</p>
                        <p className="text-white font-medium">{selectedRental.estimatedHours}h</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-400">Obra</p>
                        <p className="text-white font-medium">{selectedRental.workSite}</p>
                      </div>
                    </div>

                    {alert && selectedRental.status === 'activa' && (
                      <div className={`p-4 rounded-lg ${alert.urgency === 'critical' ? 'bg-red-500/10 border border-red-500/20' : 'bg-amber-500/10 border border-amber-500/20'}`}>
                        <p className={`font-medium ${alert.urgency === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                          <AlertTriangle className="w-5 h-5 inline mr-2" />
                          Alerta de Mantenimiento
                        </p>
                        <p className="text-sm text-slate-300 mt-2">{alert.recommendation}</p>
                        <div className="mt-2 text-xs text-slate-400">
                          <p>Último mantenimiento: {formatDate(eq?.lastMaintenanceDate || '')}</p>
                          <p>Horas acumuladas: {eq?.accumulatedHours}h / Intervalo: {eq?.maintenanceIntervalHours}h</p>
                        </div>
                      </div>
                    )}

                    {selectedRental.notes && (
                      <div>
                        <p className="text-sm text-slate-400">Notas</p>
                        <p className="text-white">{selectedRental.notes}</p>
                      </div>
                    )}
                  </>
                )
              })()}
            </div>
            <div className="flex justify-end p-6 border-t border-slate-700">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
