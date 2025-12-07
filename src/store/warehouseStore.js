import { create } from 'zustand'

// Lagerkonfiguration
const WAREHOUSE_CONFIG = {
  aisles: 5,           // Anzahl Gassen
  levels: 6,           // Anzahl Ebenen pro Regal
  depthSlots: 2,       // Tiefe (A/B Seite)
  cellWidth: 1.4,      // Breite einer Zelle
  cellHeight: 1.8,     // Höhe einer Zelle
  cellDepth: 1.2,      // Tiefe einer Zelle
  aisleWidth: 3,       // Breite der Gassen
}

// Initiale Lagerplätze generieren
const generateStorageLocations = () => {
  const locations = {}
  for (let aisle = 1; aisle <= WAREHOUSE_CONFIG.aisles; aisle++) {
    for (let level = 1; level <= WAREHOUSE_CONFIG.levels; level++) {
      for (const side of ['A', 'B']) {
        const id = `${String(aisle).padStart(2, '0')}-${String(level).padStart(2, '0')}-${side}`
        locations[id] = {
          id,
          aisle,
          level,
          side,
          occupied: false,
          palletId: null,
          reserved: false,
          // 3D Position berechnen
          position: {
            x: (aisle - 1) * (WAREHOUSE_CONFIG.cellWidth * 2 + WAREHOUSE_CONFIG.aisleWidth),
            y: (level - 1) * WAREHOUSE_CONFIG.cellHeight,
            z: side === 'A' ? -WAREHOUSE_CONFIG.cellDepth : WAREHOUSE_CONFIG.cellDepth,
          }
        }
      }
    }
  }
  return locations
}

// Demo-Paletten generieren
const generateDemoPallets = (locations) => {
  const pallets = {}
  const productGroups = ['Elektronik', 'Lebensmittel', 'Chemie', 'Textil', 'Metall']
  const locationIds = Object.keys(locations)

  // 30% der Plätze belegen
  const occupyCount = Math.floor(locationIds.length * 0.3)
  const shuffled = [...locationIds].sort(() => Math.random() - 0.5)

  for (let i = 0; i < occupyCount; i++) {
    const locId = shuffled[i]
    const palletId = `PAL-${String(i + 1).padStart(5, '0')}`

    pallets[palletId] = {
      id: palletId,
      articleNumber: `ART-${String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')}`,
      quantity: Math.floor(Math.random() * 500) + 50,
      productGroup: productGroups[Math.floor(Math.random() * productGroups.length)],
      weight: Math.floor(Math.random() * 800) + 200,
      storageLocation: locId,
      storedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'stored',
    }

    locations[locId].occupied = true
    locations[locId].palletId = palletId
  }

  return pallets
}

// Initial Vehicles (RBGs - Regalbediengeräte)
const generateVehicles = () => ({
  'RBG-1': {
    id: 'RBG-1',
    type: 'rbg',
    aisle: 1,
    position: { x: 0, y: 0, z: 0 },
    targetPosition: null,
    status: 'idle', // idle, moving, picking, placing, charging
    load: null,
    battery: 95,
    speed: 2,
    currentOrder: null,
    stats: { ordersDone: 0, distanceTraveled: 0 }
  },
  'RBG-2': {
    id: 'RBG-2',
    type: 'rbg',
    aisle: 2,
    position: { x: 0, y: 0, z: 0 },
    targetPosition: null,
    status: 'idle',
    load: null,
    battery: 88,
    speed: 2,
    currentOrder: null,
    stats: { ordersDone: 0, distanceTraveled: 0 }
  },
  'RBG-3': {
    id: 'RBG-3',
    type: 'rbg',
    aisle: 3,
    position: { x: 0, y: 0, z: 0 },
    targetPosition: null,
    status: 'idle',
    load: null,
    battery: 100,
    speed: 2,
    currentOrder: null,
    stats: { ordersDone: 0, distanceTraveled: 0 }
  },
  'AGV-1': {
    id: 'AGV-1',
    type: 'agv',
    aisle: null,
    position: { x: -8, y: 0, z: 0 },
    targetPosition: null,
    status: 'idle',
    load: null,
    battery: 92,
    speed: 1.5,
    currentOrder: null,
    stats: { ordersDone: 0, distanceTraveled: 0 }
  },
})

const initialLocations = generateStorageLocations()
const initialPallets = generateDemoPallets(initialLocations)

export const useWarehouseStore = create((set, get) => ({
  // Konfiguration
  config: WAREHOUSE_CONFIG,

  // WMS Settings
  wmsSettings: {
    storageStrategy: 'nearest', // nearest, fifo, lifo, abc, chaotic
    priorityDefault: 'normal',
    autoAssign: true,
  },

  // WCS Settings
  wcsSettings: {
    vehicleSpeed: 2,
    maxActiveVehicles: 4,
    safetyDistance: 0.5,
    enableCollisionAvoidance: true,
  },

  // Simulation State
  simulation: {
    running: false,
    speed: 1,
    time: 0,
  },

  // Lagerplätze
  storageLocations: initialLocations,

  // Paletten
  pallets: initialPallets,

  // Fahrzeuge
  vehicles: generateVehicles(),

  // Aufträge
  orders: {},
  orderQueue: [],

  // KPIs
  kpis: {
    totalPallets: Object.keys(initialPallets).length,
    occupancyRate: 30,
    ordersToday: 0,
    ordersCompleted: 0,
    avgPickTime: 0,
    throughput: 0,
  },

  // Logs/Events
  eventLog: [],

  // Ausgewählte Elemente
  selectedLocation: null,
  selectedVehicle: null,
  selectedPallet: null,

  // === ACTIONS ===

  // Simulation steuern
  setSimulationRunning: (running) => set((state) => ({
    simulation: { ...state.simulation, running }
  })),

  setSimulationSpeed: (speed) => set((state) => ({
    simulation: { ...state.simulation, speed }
  })),

  updateSimulationTime: (delta) => set((state) => ({
    simulation: { ...state.simulation, time: state.simulation.time + delta }
  })),

  // WMS Settings
  updateWmsSettings: (settings) => set((state) => ({
    wmsSettings: { ...state.wmsSettings, ...settings }
  })),

  // WCS Settings
  updateWcsSettings: (settings) => set((state) => ({
    wcsSettings: { ...state.wcsSettings, ...settings }
  })),

  // Auftrag erstellen
  createOrder: (orderData) => {
    const orderId = `ORD-${Date.now()}`
    const order = {
      id: orderId,
      type: orderData.type, // 'inbound' oder 'outbound'
      palletId: orderData.palletId,
      articleNumber: orderData.articleNumber,
      quantity: orderData.quantity,
      productGroup: orderData.productGroup,
      priority: orderData.priority || 'normal',
      status: 'pending',
      createdAt: new Date().toISOString(),
      assignedVehicle: null,
      targetLocation: orderData.targetLocation || null,
      sourceLocation: orderData.sourceLocation || null,
    }

    set((state) => ({
      orders: { ...state.orders, [orderId]: order },
      orderQueue: [...state.orderQueue, orderId],
      eventLog: [...state.eventLog, {
        time: state.simulation.time,
        type: 'order_created',
        message: `Auftrag ${orderId} erstellt: ${order.type === 'inbound' ? 'Einlagerung' : 'Auslagerung'}`,
        data: order
      }]
    }))

    return orderId
  },

  // Freien Lagerplatz finden
  findFreeLocation: (strategy = 'nearest') => {
    const state = get()
    const locations = Object.values(state.storageLocations)
      .filter(loc => !loc.occupied && !loc.reserved)

    if (locations.length === 0) return null

    switch (strategy) {
      case 'nearest':
        // Nächster zum I-Punkt (niedrigste Gasse und Ebene)
        return locations.sort((a, b) => {
          const scoreA = a.aisle * 10 + a.level
          const scoreB = b.aisle * 10 + b.level
          return scoreA - scoreB
        })[0]

      case 'fifo':
        // Höchste Ebene zuerst für besseres FIFO
        return locations.sort((a, b) => b.level - a.level)[0]

      case 'chaotic':
        // Zufällig
        return locations[Math.floor(Math.random() * locations.length)]

      default:
        return locations[0]
    }
  },

  // Lagerplatz reservieren
  reserveLocation: (locationId) => set((state) => ({
    storageLocations: {
      ...state.storageLocations,
      [locationId]: { ...state.storageLocations[locationId], reserved: true }
    }
  })),

  // Palette einlagern
  storePallet: (palletId, locationId) => set((state) => {
    const pallet = state.pallets[palletId]
    const location = state.storageLocations[locationId]

    if (!pallet || !location || location.occupied) return state

    return {
      pallets: {
        ...state.pallets,
        [palletId]: {
          ...pallet,
          storageLocation: locationId,
          storedAt: new Date().toISOString(),
          status: 'stored'
        }
      },
      storageLocations: {
        ...state.storageLocations,
        [locationId]: {
          ...location,
          occupied: true,
          palletId,
          reserved: false
        }
      },
      kpis: {
        ...state.kpis,
        totalPallets: state.kpis.totalPallets + 1,
        occupancyRate: Math.round(((state.kpis.totalPallets + 1) / Object.keys(state.storageLocations).length) * 100)
      },
      eventLog: [...state.eventLog, {
        time: state.simulation.time,
        type: 'pallet_stored',
        message: `Palette ${palletId} eingelagert an ${locationId}`,
      }]
    }
  }),

  // Palette auslagern
  retrievePallet: (palletId) => set((state) => {
    const pallet = state.pallets[palletId]
    if (!pallet || !pallet.storageLocation) return state

    const locationId = pallet.storageLocation

    return {
      pallets: {
        ...state.pallets,
        [palletId]: {
          ...pallet,
          storageLocation: null,
          status: 'retrieved'
        }
      },
      storageLocations: {
        ...state.storageLocations,
        [locationId]: {
          ...state.storageLocations[locationId],
          occupied: false,
          palletId: null
        }
      },
      kpis: {
        ...state.kpis,
        totalPallets: state.kpis.totalPallets - 1,
        occupancyRate: Math.round(((state.kpis.totalPallets - 1) / Object.keys(state.storageLocations).length) * 100)
      },
      eventLog: [...state.eventLog, {
        time: state.simulation.time,
        type: 'pallet_retrieved',
        message: `Palette ${palletId} ausgelagert von ${locationId}`,
      }]
    }
  }),

  // Fahrzeug-Position aktualisieren
  updateVehiclePosition: (vehicleId, position) => set((state) => ({
    vehicles: {
      ...state.vehicles,
      [vehicleId]: {
        ...state.vehicles[vehicleId],
        position
      }
    }
  })),

  // Fahrzeug-Status aktualisieren
  updateVehicleStatus: (vehicleId, updates) => set((state) => ({
    vehicles: {
      ...state.vehicles,
      [vehicleId]: {
        ...state.vehicles[vehicleId],
        ...updates
      }
    }
  })),

  // Auftrag an Fahrzeug zuweisen
  assignOrderToVehicle: (orderId, vehicleId) => set((state) => {
    const order = state.orders[orderId]
    const vehicle = state.vehicles[vehicleId]

    if (!order || !vehicle || vehicle.status !== 'idle') return state

    return {
      orders: {
        ...state.orders,
        [orderId]: { ...order, status: 'in_progress', assignedVehicle: vehicleId }
      },
      vehicles: {
        ...state.vehicles,
        [vehicleId]: { ...vehicle, status: 'moving', currentOrder: orderId }
      },
      orderQueue: state.orderQueue.filter(id => id !== orderId),
      eventLog: [...state.eventLog, {
        time: state.simulation.time,
        type: 'order_assigned',
        message: `Auftrag ${orderId} an ${vehicleId} zugewiesen`,
      }]
    }
  }),

  // Auftrag abschließen
  completeOrder: (orderId) => set((state) => {
    const order = state.orders[orderId]
    if (!order) return state

    const vehicleId = order.assignedVehicle

    return {
      orders: {
        ...state.orders,
        [orderId]: { ...order, status: 'completed', completedAt: new Date().toISOString() }
      },
      vehicles: vehicleId ? {
        ...state.vehicles,
        [vehicleId]: {
          ...state.vehicles[vehicleId],
          status: 'idle',
          currentOrder: null,
          load: null,
          stats: {
            ...state.vehicles[vehicleId].stats,
            ordersDone: state.vehicles[vehicleId].stats.ordersDone + 1
          }
        }
      } : state.vehicles,
      kpis: {
        ...state.kpis,
        ordersCompleted: state.kpis.ordersCompleted + 1,
        ordersToday: state.kpis.ordersToday + 1,
      },
      eventLog: [...state.eventLog, {
        time: state.simulation.time,
        type: 'order_completed',
        message: `Auftrag ${orderId} abgeschlossen`,
      }]
    }
  }),

  // Neue Palette erstellen (für Einlagerung)
  createPallet: (palletData) => {
    const palletId = `PAL-${String(Date.now()).slice(-8)}`
    const pallet = {
      id: palletId,
      articleNumber: palletData.articleNumber,
      quantity: palletData.quantity,
      productGroup: palletData.productGroup,
      weight: palletData.weight || Math.floor(Math.random() * 800) + 200,
      storageLocation: null,
      storedAt: null,
      status: 'pending',
    }

    set((state) => ({
      pallets: { ...state.pallets, [palletId]: pallet }
    }))

    return palletId
  },

  // Selection
  setSelectedLocation: (locationId) => set({ selectedLocation: locationId }),
  setSelectedVehicle: (vehicleId) => set({ selectedVehicle: vehicleId }),
  setSelectedPallet: (palletId) => set({ selectedPallet: palletId }),

  // Event Log leeren
  clearEventLog: () => set({ eventLog: [] }),

  // Reset
  resetSimulation: () => {
    const locations = generateStorageLocations()
    const pallets = generateDemoPallets(locations)

    set({
      storageLocations: locations,
      pallets,
      vehicles: generateVehicles(),
      orders: {},
      orderQueue: [],
      kpis: {
        totalPallets: Object.keys(pallets).length,
        occupancyRate: 30,
        ordersToday: 0,
        ordersCompleted: 0,
        avgPickTime: 0,
        throughput: 0,
      },
      simulation: { running: false, speed: 1, time: 0 },
      eventLog: [],
      selectedLocation: null,
      selectedVehicle: null,
      selectedPallet: null,
    })
  },
}))

export { WAREHOUSE_CONFIG }
