import React from 'react'
import { useWarehouseStore } from '../store/warehouseStore'

export default function SettingsPanel() {
  const wmsSettings = useWarehouseStore(state => state.wmsSettings)
  const wcsSettings = useWarehouseStore(state => state.wcsSettings)
  const updateWmsSettings = useWarehouseStore(state => state.updateWmsSettings)
  const updateWcsSettings = useWarehouseStore(state => state.updateWcsSettings)

  const strategies = [
    { value: 'nearest', label: 'Nächster Platz', desc: 'Minimiert Fahrwege' },
    { value: 'fifo', label: 'FIFO', desc: 'First In First Out' },
    { value: 'lifo', label: 'LIFO', desc: 'Last In First Out' },
    { value: 'chaotic', label: 'Chaotisch', desc: 'Zufällige Vergabe' },
  ]

  return (
    <div className="glass rounded-xl p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Einstellungen
      </h2>

      {/* WMS Settings */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <span className="text-sm font-medium text-white">WMS Konfiguration</span>
        </div>

        <div>
          <label className="text-xs text-slate-400 block mb-2">Lagerstrategie</label>
          <div className="grid grid-cols-2 gap-2">
            {strategies.map(strategy => (
              <button
                key={strategy.value}
                onClick={() => updateWmsSettings({ storageStrategy: strategy.value })}
                className={`text-left px-3 py-2 rounded-lg transition-all ${
                  wmsSettings.storageStrategy === strategy.value
                    ? 'bg-sky-500/20 border border-sky-500/50 text-white'
                    : 'bg-slate-800/50 border border-transparent text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <div className="text-sm font-medium">{strategy.label}</div>
                <div className="text-xs opacity-70">{strategy.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white">Auto-Zuweisung</div>
            <div className="text-xs text-slate-400">Aufträge automatisch zuweisen</div>
          </div>
          <button
            onClick={() => updateWmsSettings({ autoAssign: !wmsSettings.autoAssign })}
            className={`w-12 h-6 rounded-full transition-all ${
              wmsSettings.autoAssign ? 'bg-sky-500' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
              wmsSettings.autoAssign ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>
      </div>

      <div className="border-t border-slate-700/50" />

      {/* WCS Settings */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
          </div>
          <span className="text-sm font-medium text-white">WCS Konfiguration</span>
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-slate-400">Fahrzeuggeschwindigkeit</label>
            <span className="text-xs text-white">{wcsSettings.vehicleSpeed} m/s</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="5"
            step="0.5"
            value={wcsSettings.vehicleSpeed}
            onChange={(e) => updateWcsSettings({ vehicleSpeed: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-slate-400">Max. aktive Fahrzeuge</label>
            <span className="text-xs text-white">{wcsSettings.maxActiveVehicles}</span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="1"
            value={wcsSettings.maxActiveVehicles}
            onChange={(e) => updateWcsSettings({ maxActiveVehicles: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-xs text-slate-400">Sicherheitsabstand</label>
            <span className="text-xs text-white">{wcsSettings.safetyDistance} m</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="2"
            step="0.1"
            value={wcsSettings.safetyDistance}
            onChange={(e) => updateWcsSettings({ safetyDistance: parseFloat(e.target.value) })}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white">Kollisionsvermeidung</div>
            <div className="text-xs text-slate-400">Automatische Routenanpassung</div>
          </div>
          <button
            onClick={() => updateWcsSettings({ enableCollisionAvoidance: !wcsSettings.enableCollisionAvoidance })}
            className={`w-12 h-6 rounded-full transition-all ${
              wcsSettings.enableCollisionAvoidance ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
              wcsSettings.enableCollisionAvoidance ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>
      </div>
    </div>
  )
}
