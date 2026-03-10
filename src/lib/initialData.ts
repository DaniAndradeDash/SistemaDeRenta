import { Equipment, Rental, Maintenance } from '@/types'
import { generateId } from './storage'

const createInitialData = () => {
  const today = new Date()
  const threeDaysAgo = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000)
  const tenDaysAgo = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000)
  const fifteenDaysAgo = new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000)
  const twentyDaysAgo = new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000)

  const equipment: Equipment[] = [
    {
      id: generateId(),
      name: 'Compactadora Bailarina CAT',
      category: 'compactadora',
      brand: 'CAT',
      model: 'CB13',
      serialNumber: 'CAT-CB13-001',
      status: 'disponible',
      lastMaintenanceDate: threeDaysAgo.toISOString(),
      accumulatedHours: 120,
      maintenanceIntervalDays: 7,
      maintenanceIntervalHours: 200,
      dailyRate: 1500,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Allanadora Doble Doble',
      category: 'allanadora',
      brand: 'Whiteman',
      model: 'WDP15',
      serialNumber: 'WM-WDP15-001',
      status: 'en_renta',
      lastMaintenanceDate: fifteenDaysAgo.toISOString(),
      accumulatedHours: 520,
      maintenanceIntervalDays: 30,
      maintenanceIntervalHours: 500,
      dailyRate: 2200,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Mezcladora de Concreto 1 saco',
      category: 'mezcladora',
      brand: 'Imer',
      model: 'Mix 360',
      serialNumber: 'IMER-360-001',
      status: 'disponible',
      lastMaintenanceDate: tenDaysAgo.toISOString(),
      accumulatedHours: 80,
      maintenanceIntervalDays: 14,
      maintenanceIntervalHours: 150,
      dailyRate: 600,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Plataforma Telescópica',
      category: 'plataforma',
      brand: 'JLG',
      model: '450AJ',
      serialNumber: 'JLG-450-001',
      status: 'mantenimiento',
      lastMaintenanceDate: twentyDaysAgo.toISOString(),
      accumulatedHours: 450,
      maintenanceIntervalDays: 30,
      maintenanceIntervalHours: 400,
      dailyRate: 3500,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Compactadora de Placa',
      category: 'compactadora',
      brand: 'Wacker',
      model: 'DPU 6555',
      serialNumber: 'WK-DPU-001',
      status: 'disponible',
      lastMaintenanceDate: threeDaysAgo.toISOString(),
      accumulatedHours: 200,
      maintenanceIntervalDays: 7,
      maintenanceIntervalHours: 200,
      dailyRate: 1200,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Allanadora Simple',
      category: 'allanadora',
      brand: 'Whiteman',
      model: 'WHS8',
      serialNumber: 'WM-WHS8-001',
      status: 'disponible',
      lastMaintenanceDate: tenDaysAgo.toISOString(),
      accumulatedHours: 300,
      maintenanceIntervalDays: 30,
      maintenanceIntervalHours: 500,
      dailyRate: 1200,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Cortadora de Concreto',
      category: 'otro',
      brand: 'Husqvarna',
      'model': 'TS 400 F',
      serialNumber: 'HUS-TS400-001',
      status: 'en_renta',
      lastMaintenanceDate: threeDaysAgo.toISOString(),
      accumulatedHours: 50,
      maintenanceIntervalDays: 14,
      maintenanceIntervalHours: 100,
      dailyRate: 800,
      createdAt: twentyDaysAgo.toISOString()
    },
    {
      id: generateId(),
      name: 'Vibrador de Concreto',
      category: 'otro',
      brand: 'Makita',
      model: 'VR3500',
      serialNumber: 'MAK-VR3500-001',
      status: 'disponible',
      lastMaintenanceDate: fifteenDaysAgo.toISOString(),
      accumulatedHours: 180,
      maintenanceIntervalDays: 7,
      maintenanceIntervalHours: 150,
      dailyRate: 500,
      createdAt: twentyDaysAgo.toISOString()
    }
  ]

  const rentals: Rental[] = [
    {
      id: generateId(),
      equipmentId: equipment[1].id,
      clientName: 'Constructora ABC',
      clientPhone: '55-1234-5678',
      clientEmail: 'contacto@abc.com',
      startDate: threeDaysAgo.toISOString(),
      endDate: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedHours: 40,
      workSite: 'Av. Principal #123, Col. Centro',
      status: 'activa',
      notes: 'Obra de estacionamiento',
      createdAt: threeDaysAgo.toISOString()
    },
    {
      id: generateId(),
      equipmentId: equipment[6].id,
      clientName: 'Edificaciones XYZ',
      clientPhone: '55-8765-4321',
      clientEmail: 'proyectos@xyz.com',
      startDate: tenDaysAgo.toISOString(),
      endDate: threeDaysAgo.toISOString(),
      estimatedHours: 24,
      actualHours: 28,
      workSite: 'Boulevard Reforma #500',
      status: 'completada',
      createdAt: tenDaysAgo.toISOString()
    },
    {
      id: generateId(),
      equipmentId: equipment[6].id,
      clientName: 'Inmobiliaria Delta',
      clientPhone: '55-5555-5555',
      clientEmail: 'operaciones@delta.com',
      startDate: today.toISOString(),
      endDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedHours: 16,
      workSite: 'Callejon del Artesano #45',
      status: 'activa',
      createdAt: today.toISOString()
    }
  ]

  const maintenance: Maintenance[] = [
    {
      id: generateId(),
      equipmentId: equipment[0].id,
      type: 'preventivo',
      description: 'Cambio de aceite, filtros y revisión general',
      performedBy: 'Juan Pérez',
      cost: 2500,
      hoursAtMaintenance: 120,
      nextMaintenanceDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      nextMaintenanceHours: 200,
      status: 'completado',
      createdAt: threeDaysAgo.toISOString()
    },
    {
      id: generateId(),
      equipmentId: equipment[1].id,
      type: 'preventivo',
      description: 'Cambio de aceite, limpieza de aspas, inspección de motor',
      performedBy: 'Juan Pérez',
      cost: 3200,
      hoursAtMaintenance: 500,
      nextMaintenanceDate: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      nextMaintenanceHours: 600,
      status: 'completado',
      createdAt: fifteenDaysAgo.toISOString()
    },
    {
      id: generateId(),
      equipmentId: equipment[3].id,
      type: 'correctivo',
      description: 'Reparación de hidráulico y cambio de mangueras',
      performedBy: 'Taller Mecánico Industrial',
      cost: 15000,
      hoursAtMaintenance: 450,
      nextMaintenanceDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      nextMaintenanceHours: 800,
      status: 'en_progreso',
      createdAt: twentyDaysAgo.toISOString()
    }
  ]

  return { equipment, rentals, maintenance }
}

export const initializeData = () => {
  const existingEquipment = localStorage.getItem('equippro_equipment')
  if (!existingEquipment) {
    const { equipment, rentals, maintenance } = createInitialData()
    localStorage.setItem('equippro_equipment', JSON.stringify(equipment))
    localStorage.setItem('equippro_rentals', JSON.stringify(rentals))
    localStorage.setItem('equippro_maintenance', JSON.stringify(maintenance))
  }
}
