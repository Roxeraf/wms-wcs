import React, { useState, useMemo } from 'react'
import { useWarehouseStore } from '../store/warehouseStore'

export default function InventoryPanel() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterGroup, setFilterGroup] = useState('all')

  const pallets = useWarehouseStore(state => state.pallets)
  const storageLocations = useWarehouseStore(state => state.storageLocations)
  const setSelectedPallet = useWarehouseStore(state => state.setSelectedPallet)
  const setSelectedLocation = useWarehouseStore(state => state.setSelectedLocation)
  const selectedPallet = useWarehouseStore(state => state.selectedPallet)

  const productGroups = ['all', 'Elektronik', 'Lebensmittel', 'Chemie', 'Textil', 'Metall']

  const groupColors = {
    'Elektronik': 'bg-blue-500',
    'Lebensmittel': 'bg-green-500',
    'Chemie': 'bg-purple-500',
    'Textil': 'bg-pink-500',
    'Metall': 'bg-slate-500',
  }

  const filteredPallets = useMemo(() => {
    return Object.values(pallets)
      .filter(p => p.status === 'stored')
      .filter(p => {
        if (filterGroup !== 'all' && p.productGroup !== filterGroup) return false
        if (searchTerm) {
          const search = searchTerm.toLowerCase()
          return (
            p.id.toLowerCase().includes(search) ||
            p.articleNumber.toLowerCase().includes(search) ||
            p.storageLocation?.toLowerCase().includes(search)
          )
        }
        return true
      })
      .sort((a, b) => new Date(b.storedAt) - new Date(a.storedAt))
  }, [pallets, filterGroup, searchTerm])

  const handlePalletClick = (pallet) => {
    setSelectedPallet(pallet.id)
    if (pallet.storageLocation) {
      setSelectedLocation(pallet.storageLocation)
    }
  }

  return (
    <div className="glass rounded-xl p-4 flex flex-col h-full">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        Bestand
        <span className="ml-auto text-sm font-normal text-slate-400">
          {filteredPallets.length} Paletten
        </span>
      </h2>

      {/* Search */}
      <div className="relative mb-3">
        <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Suchen..."
          className="w-full bg-slate-800/70 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500 transition-colors"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
        {productGroups.map(group => (
          <button
            key={group}
            onClick={() => setFilterGroup(group)}
            className={`px-2.5 py-1 text-xs rounded-md whitespace-nowrap transition-all ${
              filterGroup === group
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800/50 text-slate-400 hover:text-white'
            }`}
          >
            {group === 'all' ? 'Alle' : group}
          </button>
        ))}
      </div>

      {/* Pallet List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 min-h-0">
        {filteredPallets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span className="text-sm">Keine Paletten gefunden</span>
          </div>
        ) : (
          filteredPallets.map(pallet => (
            <button
              key={pallet.id}
              onClick={() => handlePalletClick(pallet)}
              className={`w-full text-left bg-slate-800/50 rounded-lg p-3 hover:bg-slate-800 transition-all ${
                selectedPallet === pallet.id ? 'ring-2 ring-sky-500' : ''
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2.5 h-2.5 rounded-full ${groupColors[pallet.productGroup]}`} />
                <span className="text-sm font-medium text-white">{pallet.id}</span>
                <span className="ml-auto text-xs text-slate-400">{pallet.storageLocation}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{pallet.articleNumber}</span>
                <span className="text-slate-500">{pallet.quantity} Stk.</span>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Selected Pallet Details */}
      {selectedPallet && pallets[selectedPallet] && (
        <div className="mt-3 pt-3 border-t border-slate-700/50">
          <div className="bg-slate-800/70 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">{pallets[selectedPallet].id}</span>
              <div className={`w-3 h-3 rounded-full ${groupColors[pallets[selectedPallet].productGroup]}`} />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400">Artikel:</span>
                <span className="text-white ml-1">{pallets[selectedPallet].articleNumber}</span>
              </div>
              <div>
                <span className="text-slate-400">Menge:</span>
                <span className="text-white ml-1">{pallets[selectedPallet].quantity}</span>
              </div>
              <div>
                <span className="text-slate-400">Gewicht:</span>
                <span className="text-white ml-1">{pallets[selectedPallet].weight} kg</span>
              </div>
              <div>
                <span className="text-slate-400">Gruppe:</span>
                <span className="text-white ml-1">{pallets[selectedPallet].productGroup}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Lagerplatz:</span>
                <span className="text-white ml-1">{pallets[selectedPallet].storageLocation || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
