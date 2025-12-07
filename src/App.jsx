import React, { useState, Suspense } from 'react'
import Warehouse3D from './components/Warehouse3D'
import ControlPanel from './components/ControlPanel'
import OrderPanel from './components/OrderPanel'
import Dashboard from './components/Dashboard'
import SettingsPanel from './components/SettingsPanel'
import EventLog from './components/EventLog'
import InventoryPanel from './components/InventoryPanel'

// Tab Configuration
const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'orders', label: 'Aufträge', icon: OrderIcon },
  { id: 'inventory', label: 'Bestand', icon: InventoryIcon },
  { id: 'settings', label: 'Einstellungen', icon: SettingsIcon },
]

function DashboardIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

function OrderIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  )
}

function InventoryIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

// Loading Screen
function LoadingScreen() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-900">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-white mb-2">Lager wird geladen...</h2>
        <p className="text-slate-400 text-sm">3D Hochregallager initialisieren</p>
      </div>
    </div>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'orders':
        return <OrderPanel />
      case 'inventory':
        return <InventoryPanel />
      case 'settings':
        return <SettingsPanel />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="w-full h-full flex bg-slate-900 overflow-hidden">
      {/* Left Sidebar */}
      <div className={`flex flex-col h-full bg-slate-800/50 border-r border-slate-700/50 transition-all duration-300 ${
        sidebarCollapsed ? 'w-16' : 'w-80'
      }`}>
        {/* Control Panel */}
        <div className={`p-3 ${sidebarCollapsed ? 'hidden' : ''}`}>
          <ControlPanel />
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-col gap-1 px-2 py-2 border-t border-slate-700/50">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-sky-500/20 text-sky-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <tab.icon />
              {!sidebarCollapsed && <span className="text-sm font-medium">{tab.label}</span>}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className={`flex-1 overflow-hidden p-3 ${sidebarCollapsed ? 'hidden' : ''}`}>
          {renderTabContent()}
        </div>

        {/* Collapse Button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="p-3 text-slate-400 hover:text-white transition-colors border-t border-slate-700/50"
        >
          <svg
            className={`w-5 h-5 mx-auto transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Main 3D View */}
      <div className="flex-1 relative">
        <Suspense fallback={<LoadingScreen />}>
          <Warehouse3D />
        </Suspense>

        {/* Overlay Controls */}
        <div className="absolute top-4 left-4 right-4 flex justify-between pointer-events-none">
          {/* View Title */}
          <div className="glass rounded-lg px-4 py-2 pointer-events-auto">
            <h1 className="text-white font-semibold">3D Hochregallager</h1>
            <p className="text-xs text-slate-400">Maus: Drehen | Scrollen: Zoom | Shift+Maus: Verschieben</p>
          </div>

          {/* Legend */}
          <div className="glass rounded-lg px-4 py-2 pointer-events-auto">
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-blue-500" />
                <span className="text-slate-300">Elektronik</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-green-500" />
                <span className="text-slate-300">Lebensmittel</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-purple-500" />
                <span className="text-slate-300">Chemie</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-pink-500" />
                <span className="text-slate-300">Textil</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-slate-500" />
                <span className="text-slate-300">Metall</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Info Bar */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="glass rounded-lg px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-slate-300">I-Punkt: Einlagerung</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-slate-300">O-Punkt: Auslagerung</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-sky-500" />
                <span className="text-slate-300">RBG: Regalbediengerät</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-slate-300">AGV: Flurförderzeug</span>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Powered by Three.js & React
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Event Log */}
      <div className="w-72 h-full border-l border-slate-700/50 bg-slate-800/30">
        <EventLog />
      </div>
    </div>
  )
}
