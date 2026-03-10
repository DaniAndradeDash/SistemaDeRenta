export type EquipmentStatus = 'disponible' | 'en_renta' | 'mantenimiento' | 'fuera_servicio'
export type RentalStatus = 'activa' | 'completada' | 'cancelada'
export type MaintenanceStatus = 'completado' | 'pendiente' | 'en_progreso'
export type MaintenanceType = 'preventivo' | 'correctivo' | 'inspeccion'
export type EquipmentCategory = 'compactadora' | 'allanadora' | 'mezcladora' | 'plataforma' | 'otro'

export interface Equipment {
  id: string
  name: string
  category: EquipmentCategory
  brand: string
  model: string
  serialNumber: string
  status: EquipmentStatus
  lastMaintenanceDate: string
  accumulatedHours: number
  maintenanceIntervalDays: number
  maintenanceIntervalHours: number
  imageUrl?: string
  dailyRate: number
  createdAt: string
}

export interface Rental {
  id: string
  equipmentId: string
  clientName: string
  clientPhone: string
  clientEmail: string
  startDate: string
  endDate: string
  actualEndDate?: string
  estimatedHours: number
  actualHours?: number
  workSite: string
  status: RentalStatus
  notes?: string
  createdAt: string
}

export interface Maintenance {
  id: string
  equipmentId: string
  type: MaintenanceType
  description: string
  performedBy: string
  cost: number
  hoursAtMaintenance: number
  nextMaintenanceDate?: string
  nextMaintenanceHours?: number
  status: MaintenanceStatus
  createdAt: string
}

export interface MaintenanceAlert {
  equipment: Equipment
  type: 'time' | 'hours' | 'upcoming'
  daysSinceMaintenance: number
  hoursSinceMaintenance: number
  recommendation: string
  urgency: 'critical' | 'warning' | 'info'
}
