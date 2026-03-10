import { Equipment, Rental, Maintenance, MaintenanceAlert } from '@/types'

const STORAGE_KEYS = {
  EQUIPMENT: 'equippro_equipment',
  RENTALS: 'equippro_rentals',
  MAINTENANCE: 'equippro_maintenance',
  AUTH: 'equippro_auth'
}

export const getEquipment = (): Equipment[] => {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT)
  return data ? JSON.parse(data) : []
}

export const saveEquipment = (equipment: Equipment[]) => {
  localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment))
}

export const getRentals = (): Rental[] => {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(STORAGE_KEYS.RENTALS)
  return data ? JSON.parse(data) : []
}

export const saveRentals = (rentals: Rental[]) => {
  localStorage.setItem(STORAGE_KEYS.RENTALS, JSON.stringify(rentals))
}

export const getMaintenance = (): Maintenance[] => {
  if (typeof window === 'undefined') return []
  const data = localStorage.getItem(STORAGE_KEYS.MAINTENANCE)
  return data ? JSON.parse(data) : []
}

export const saveMaintenance = (maintenance: Maintenance[]) => {
  localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(maintenance))
}

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(STORAGE_KEYS.AUTH) === 'true'
}

export const setAuthenticated = (value: boolean) => {
  localStorage.setItem(STORAGE_KEYS.AUTH, String(value))
}

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const checkMaintenanceAlert = (equipment: Equipment): MaintenanceAlert | null => {
  const now = new Date()
  const lastMaintenance = new Date(equipment.lastMaintenanceDate)
  const daysSinceMaintenance = Math.floor((now.getTime() - lastMaintenance.getTime()) / (1000 * 60 * 60 * 24))
  const hoursSinceMaintenance = equipment.accumulatedHours

  if (equipment.maintenanceIntervalDays > 0 && daysSinceMaintenance > equipment.maintenanceIntervalDays) {
    return {
      equipment,
      type: 'time',
      daysSinceMaintenance,
      hoursSinceMaintenance,
      recommendation: 'MANTENIMIENTO VENCIDO: Han pasado más días del intervalo establecido. Solicitar al mecánico para mantenimiento en taller.',
      urgency: 'critical'
    }
  }

  if (equipment.maintenanceIntervalHours > 0 && hoursSinceMaintenance > equipment.maintenanceIntervalHours) {
    return {
      equipment,
      type: 'hours',
      daysSinceMaintenance,
      hoursSinceMaintenance,
      recommendation: 'MANTENIMIENTO POR HORAS: Las horas acumuladas exceden el límite. Requiere mantenimiento obligatorio antes de rentar.',
      urgency: 'critical'
    }
  }

  if (equipment.maintenanceIntervalDays > 0 && daysSinceMaintenance > equipment.maintenanceIntervalDays * 0.7) {
    return {
      equipment,
      type: 'upcoming',
      daysSinceMaintenance,
      hoursSinceMaintenance,
      recommendation: 'MANTENIMIENTO PRÓXIMO: Considerar dar mantenimiento antes de rentar para evitar retrasos.',
      urgency: 'warning'
    }
  }

  if (equipment.maintenanceIntervalHours > 0 && hoursSinceMaintenance > equipment.maintenanceIntervalHours * 0.7) {
    return {
      equipment,
      type: 'upcoming',
      daysSinceMaintenance,
      hoursSinceMaintenance,
      recommendation: 'MANTENIMIENTO PRÓXIMO POR HORAS: Se acerca al límite de horas. Considerar mantenimiento.',
      urgency: 'warning'
    }
  }

  return null
}

export const getAllMaintenanceAlerts = (equipment: Equipment[]): MaintenanceAlert[] => {
  return equipment
    .map(checkMaintenanceAlert)
    .filter((alert): alert is MaintenanceAlert => alert !== null)
    .sort((a, b) => {
      const urgencyOrder = { critical: 0, warning: 1, info: 2 }
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    })
}

export const getEquipmentById = (id: string): Equipment | undefined => {
  return getEquipment().find(e => e.id === id)
}

export const getRentalsByEquipmentId = (equipmentId: string): Rental[] => {
  return getRentals().filter(r => r.equipmentId === equipmentId)
}

export const getActiveRentals = (): Rental[] => {
  return getRentals().filter(r => r.status === 'activa')
}

export const getRentalsThisMonth = (): Rental[] => {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  return getRentals().filter(r => new Date(r.startDate) >= startOfMonth)
}
