import React, { useState } from 'react'
import { useWarehouseStore } from '../store/warehouseStore'

// Icons als SVG-Komponenten
const PlayIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
  </svg>
)

const PauseIcon = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
  </svg>
)

const ResetIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
)

export default function ControlPanel() {
  const simulation = useWarehouseStore(state => state.simulation)
  const setSimulationRunning = useWarehouseStore(state => state.setSimulationRunning)
  const setSimulationSpeed = useWarehouseStore(state => state.setSimulationSpeed)
  const resetSimulation = useWarehouseStore(state => state.resetSimulation)
  const kpis = useWarehouseStore(state => state.kpis)

  const speeds = [0.5, 1, 2, 5]

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return (
    <div className="glass rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">WMS/WCS Simulation</h1>
            <p className="text-xs text-slate-400">Hochregallager 3D</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-sky-400 number-display">
            {formatTime(simulation.time)}
          </div>
          <div className="text-xs text-slate-400">Simulationszeit</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSimulationRunning(!simulation.running)}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium transition-all ${
            simulation.running
              ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
              : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
          }`}
        >
          {simulation.running ? <PauseIcon /> : <PlayIcon />}
          {simulation.running ? 'Pause' : 'Start'}
        </button>

        <button
          onClick={resetSimulation}
          className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-700 transition-all"
        >
          <ResetIcon />
          Reset
        </button>
      </div>

      {/* Speed Control */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Geschwindigkeit</span>
          <span className="text-sm font-medium text-sky-400">{simulation.speed}x</span>
        </div>
        <div className="flex gap-1">
          {speeds.map(speed => (
            <button
              key={speed}
              onClick={() => setSimulationSpeed(speed)}
              className={`flex-1 py-1.5 text-sm rounded-md transition-all ${
                simulation.speed === speed
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="text-2xl font-bold text-white number-display">{kpis.totalPallets}</div>
          <div className="text-xs text-slate-400">Paletten im Lager</div>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="text-2xl font-bold text-emerald-400 number-display">{kpis.occupancyRate}%</div>
          <div className="text-xs text-slate-400">Auslastung</div>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="text-2xl font-bold text-sky-400 number-display">{kpis.ordersToday}</div>
          <div className="text-xs text-slate-400">Aufträge heute</div>
        </div>
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="text-2xl font-bold text-amber-400 number-display">{kpis.ordersCompleted}</div>
          <div className="text-xs text-slate-400">Abgeschlossen</div>
        </div>
      </div>
    </div>
  )
}
