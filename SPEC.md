# Sistema de Control de Renta, Inventario y Mantenimiento - MVP

## 1. Project Overview

- **Project Name**: EquipPro - Sistema de Gestión de Equipos de Construcción
- **Type**: Web Application (Next.js)
- **Core Functionality**: Control integral de inventario, renta y mantenimiento de equipos de construcción con alertas inteligentes basadas en tiempo y horas de uso
- **Target Users**: Empresas de renta de equipos de construcción, administradores y técnicos de mantenimiento

## 2. UI/UX Specification

### Layout Structure

- **Login Page**: Página única de autenticación
- **Dashboard Layout**: Sidebar navegación + contenido principal
- **Responsive Breakpoints**:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

### Visual Design

- **Color Palette**:
  - Primary: `#0F172A` (slate-900) - Fondo principal
  - Secondary: `#1E293B` (slate-800) - Cards y superficies
  - Accent: `#F59E0B` (amber-500) - Acciones principales, advertencias
  - Success: `#10B981` (emerald-500) - Disponible, completado
  - Danger: `#EF4444` (red-500) - Crítico, mantenimiento urgente
  - Warning: `#F59E0B` (amber-500) - Alertas de mantenimiento
  - Info: `#3B82F6` (blue-500) - Información
  - Text Primary: `#F8FAFC` (slate-50)
  - Text Secondary: `#94A3B8` (slate-400)

- **Typography**:
  - Font Family: Inter (Google Fonts)
  - Headings: 24px-32px, font-weight 700
  - Body: 14px-16px, font-weight 400
  - Small: 12px

- **Spacing**: Sistema de 4px (Tailwind default)

### Components

- **Login Form**: Email, contraseña, botón de acceso
- **Sidebar Navigation**: Logo, navegación principal, cerrar sesión
- **Stat Cards**: Icono, valor grande, etiqueta, indicador de estado
- **Data Tables**: Encabezados, filas, acciones, paginación
- **Equipment Cards**: Imagen, nombre, estado, acciones rápidas
- **Modal Forms**: Crear/editar equipos, rentas, mantenimiento
- **Status Badges**: Disponible, En Renta, Mantenimiento, Necesita Mantenimiento
- **Alert Cards**: Alertas de mantenimiento con recomendaciones

## 3. Functionality Specification

### Authentication
- Login con email y contraseña (simulado con localStorage)
- Credenciales demo: admin@equippro.com / admin123

### Dashboard
- **Stats Overview**:
  - Equipos disponibles (verde)
  - Equipos en renta (azul)
  - Equipos en mantenimiento (amarillo)
  - Rentas del mes (número)
- **Alertas de Mantenimiento**: Lista de equipos que requieren mantenimiento

### Inventory (Inventario)
- Lista completa de equipos
- Cada equipo tiene:
  - ID, Nombre, Categoría, Marca, Modelo
  - Estado (Disponible, En Renta, Mantenimiento)
  - Última fecha de mantenimiento
  - Horas acumuladas
  - Intervalo de mantenimiento (días y/o horas)
- Agregar/Editar/Eliminar equipos

### Rentas
- Registrar nuevas rentas:
  - Cliente, equipo, fecha inicio, fecha fin prevista
  - Horas estimadas, obra/dirección
- Seguimiento de rentas activas
- Historial de rentas
- Calcular automáticamente si necesita mantenimiento

### Mantenimiento
- Registro de mantenimientos realizados
- Programación de próximos mantenimientos
- Alertas basadas en:
  - **Tiempo**: Si pasaron más de X días desde último mantenimiento
  - **Horas**: Si las horas acumuladas exceden el límite

### Lógica de Alertas de Mantenimiento

```
SI (fecha_actual - ultimo_mantenimiento) > intervalo_dias ENTONCES
  - Estado: NECESITA MANTENIMIENTO
  - Recomendación: "Solicitar mantenimiento"
  - Acción: Solicitar al mecánico

SI horas_acumuladas > intervalo_horas ENTONCES
  - Estado: MANTENIMIENTO POR HORAS
  - Recomendación: "Mantenimiento obligatorio"

SI (días_transcurridos > 0.7 * intervalo_días) O (horas > 0.7 * intervalo_horas) ENTONCES
  - Estado: MANTENIMIENTO PRÓXIMO
  - Recomendación: "Considerar mantenimiento antes de rentar"
```

## 4. Data Models

### Equipment
```typescript
{
  id: string
  name: string
  category: 'compactadora' | 'allanadora' | 'mezcladora' | 'plataforma' | 'otro'
  brand: string
  model: string
  serialNumber: string
  status: 'disponible' | 'en_renta' | 'mantenimiento' | 'fuera_servicio'
  lastMaintenanceDate: Date
  accumulatedHours: number
  maintenanceIntervalDays: number
  maintenanceIntervalHours: number
  imageUrl?: string
  dailyRate: number
  createdAt: Date
}
```

### Rental
```typescript
{
  id: string
  equipmentId: string
  clientName: string
  clientPhone: string
  clientEmail: string
  startDate: Date
  endDate: Date
  actualEndDate?: Date
  estimatedHours: number
  actualHours?: number
  workSite: string
  status: 'activa' | 'completada' | 'cancelada'
  notes?: string
  createdAt: Date
}
```

### Maintenance
```typescript
{
  id: string
  equipmentId: string
  type: 'preventivo' | 'correctivo' | 'inspeccion'
  description: string
  performedBy: string
  cost: number
  hoursAtMaintenance: number
  nextMaintenanceDate?: Date
  nextMaintenanceHours?: number
  status: 'completado' | 'pendiente' | 'en_progreso'
  createdAt: Date
}
```

## 5. Pages Structure

1. `/login` - Página de login
2. `/dashboard` - Dashboard principal
3. `/inventory` - Inventario de equipos
4. `/rentals` - Gestión de rentas
5. `/maintenance` - Mantenimiento de equipos

## 6. Acceptance Criteria

- [ ] Login funciona correctamente
- [ ] Dashboard muestra estadísticas en tiempo real
- [ ] Se pueden agregar/editar/eliminar equipos
- [ ] Se pueden crear y rastrear rentas
- [ ] Las alertas de mantenimiento se calculan correctamente
- [ ] La interfaz es responsiva y funcional
- [ ] Los datos persisten en localStorage
