import React from 'react'
import { useWarehouseStore } from '../store/warehouseStore'

export default function Dashboard() {
  const kpis = useWarehouseStore(state => state.kpis)
  const vehicles = useWarehouseStore(state => state.vehicles)
  const orders = useWarehouseStore(state => state.orders)
  const storageLocations = useWarehouseStore(state => state.storageLocations)
  const pallets = useWarehouseStore(state => state.pallets)

  // Berechnungen
  const totalLocations = Object.keys(storageLocations).length
  const occupiedLocations = Object.values(storageLocations).filter(l => l.occupied).length
  const freeLocations = totalLocations - occupiedLocations

  const vehicleStats = Object.values(vehicles)
  const activeVehicles = vehicleStats.filter(v => v.status !== 'idle').length
  const totalVehicles = vehicleStats.length

  const pendingOrders = Object.values(orders).filter(o => o.status === 'pending').length
  const inProgressOrders = Object.values(orders).filter(o => o.status === 'in_progress').length

  // Produktgruppen-Verteilung
  const productGroupCounts = Object.values(pallets)
    .filter(p => p.status === 'stored')
    .reduce((acc, p) => {
      acc[p.productGroup] = (acc[p.productGroup] || 0) + 1
      return acc
    }, {})

  const groupColors = {
    'Elektronik': 'bg-blue-500',
    'Lebensmittel': 'bg-green-500',
    'Chemie': 'bg-purple-500',
    'Textil': 'bg-pink-500',
    'Metall': 'bg-slate-500',
  }

  return (
    <div className="glass rounded-xl p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Dashboard
      </h2>

      {/* Lagerauslastung */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Lagerauslastung</span>
          <span className="text-white font-medium">{kpis.occupancyRate}%</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              kpis.occupancyRate > 80 ? 'bg-red-500' :
              kpis.occupancyRate > 60 ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${kpis.occupancyRate}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>{occupiedLocations} belegt</span>
          <span>{freeLocations} frei</span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-gradient-to-br from-sky-500/20 to-sky-500/5 rounded-lg p-3 border border-sky-500/20">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-xs text-slate-400">Fahrzeuge aktiv</span>
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {activeVehicles}<span className="text-sm text-slate-400">/{totalVehicles}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500/20 to-amber-500/5 rounded-lg p-3 border border-amber-500/20">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-xs text-slate-400">Wartend</span>
          </div>
          <div className="text-xl font-bold text-white mt-1">{pendingOrders}</div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 rounded-lg p-3 border border-emerald-500/20">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-xs text-slate-400">Abgeschlossen</span>
          </div>
          <div className="text-xl font-bold text-white mt-1">{kpis.ordersCompleted}</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 rounded-lg p-3 border border-purple-500/20">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-xs text-slate-400">In Bearbeitung</span>
          </div>
          <div className="text-xl font-bold text-white mt-1">{inProgressOrders}</div>
        </div>
      </div>

      {/* Produktgruppen-Verteilung */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-slate-400">Produktgruppen</h3>
        <div className="space-y-1.5">
          {Object.entries(productGroupCounts).map(([group, count]) => {
            const percentage = Math.round((count / kpis.totalPallets) * 100) || 0
            return (
              <div key={group} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded ${groupColors[group]}`} />
                <span className="text-xs text-slate-300 flex-1">{group}</span>
                <span className="text-xs text-slate-400">{count}</span>
                <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${groupColors[group]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Fahrzeug-Status */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-slate-400">Fahrzeugstatus</h3>
        <div className="space-y-1">
          {Object.values(vehicles).map(vehicle => (
            <div
              key={vehicle.id}
              className="flex items-center justify-between bg-slate-800/50 rounded-lg px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  vehicle.status === 'idle' ? 'bg-slate-400' :
                  vehicle.status === 'moving' ? 'bg-sky-400 animate-pulse' :
                  vehicle.status === 'picking' || vehicle.status === 'placing' ? 'bg-amber-400 animate-pulse' :
                  'bg-emerald-400'
                }`} />
                <span className="text-sm text-white font-medium">{vehicle.id}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${
                  vehicle.type === 'rbg' ? 'bg-sky-500/20 text-sky-400' : 'bg-emerald-500/20 text-emerald-400'
                }`}>
                  {vehicle.type.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm14 1a1 1 0 00-1-1H5a1 1 0 00-1 1v6h12V6z" />
                  </svg>
                  <span className="text-xs text-slate-400">{vehicle.battery}%</span>
                </div>
                <span className={`text-xs capitalize ${
                  vehicle.status === 'idle' ? 'text-slate-400' :
                  vehicle.status === 'moving' ? 'text-sky-400' :
                  'text-amber-400'
                }`}>
                  {vehicle.status === 'idle' ? 'Bereit' :
                   vehicle.status === 'moving' ? 'Fährt' :
                   vehicle.status === 'picking' ? 'Aufnahme' :
                   vehicle.status === 'placing' ? 'Ablage' : vehicle.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
