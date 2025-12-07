import React, { useState } from 'react'
import { useWarehouseStore } from '../store/warehouseStore'

export default function OrderPanel() {
  const [orderType, setOrderType] = useState('inbound')
  const [formData, setFormData] = useState({
    articleNumber: '',
    quantity: '',
    productGroup: 'Elektronik',
    priority: 'normal',
    palletId: '',
  })

  const createOrder = useWarehouseStore(state => state.createOrder)
  const createPallet = useWarehouseStore(state => state.createPallet)
  const findFreeLocation = useWarehouseStore(state => state.findFreeLocation)
  const orders = useWarehouseStore(state => state.orders)
  const pallets = useWarehouseStore(state => state.pallets)

  // Gespeicherte Paletten für Auslagerung
  const storedPallets = Object.values(pallets).filter(p => p.status === 'stored')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (orderType === 'inbound') {
      // Neue Palette erstellen
      const palletId = createPallet({
        articleNumber: formData.articleNumber || `ART-${Math.floor(Math.random() * 9999)}`,
        quantity: parseInt(formData.quantity) || 100,
        productGroup: formData.productGroup,
      })

      // Einlagerungsauftrag erstellen
      const targetLocation = findFreeLocation()
      if (targetLocation) {
        createOrder({
          type: 'inbound',
          palletId,
          articleNumber: formData.articleNumber,
          quantity: parseInt(formData.quantity) || 100,
          productGroup: formData.productGroup,
          priority: formData.priority,
          targetLocation: targetLocation.id,
        })
      }
    } else {
      // Auslagerungsauftrag erstellen
      if (formData.palletId) {
        const pallet = pallets[formData.palletId]
        if (pallet) {
          createOrder({
            type: 'outbound',
            palletId: formData.palletId,
            articleNumber: pallet.articleNumber,
            quantity: pallet.quantity,
            productGroup: pallet.productGroup,
            priority: formData.priority,
            sourceLocation: pallet.storageLocation,
          })
        }
      }
    }

    // Reset Form
    setFormData({
      articleNumber: '',
      quantity: '',
      productGroup: 'Elektronik',
      priority: 'normal',
      palletId: '',
    })
  }

  const productGroups = ['Elektronik', 'Lebensmittel', 'Chemie', 'Textil', 'Metall']
  const priorities = [
    { value: 'low', label: 'Niedrig', color: 'text-slate-400' },
    { value: 'normal', label: 'Normal', color: 'text-sky-400' },
    { value: 'high', label: 'Hoch', color: 'text-amber-400' },
    { value: 'urgent', label: 'Dringend', color: 'text-red-400' },
  ]

  // Aktive Aufträge
  const activeOrders = Object.values(orders)
    .filter(o => o.status !== 'completed')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <div className="glass rounded-xl p-4 space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        Aufträge
      </h2>

      {/* Order Type Tabs */}
      <div className="flex rounded-lg bg-slate-800/50 p-1">
        <button
          onClick={() => setOrderType('inbound')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            orderType === 'inbound'
              ? 'bg-emerald-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Einlagerung
        </button>
        <button
          onClick={() => setOrderType('outbound')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
            orderType === 'outbound'
              ? 'bg-amber-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Auslagerung
        </button>
      </div>

      {/* Order Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        {orderType === 'inbound' ? (
          <>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Artikel-Nr.</label>
              <input
                type="text"
                value={formData.articleNumber}
                onChange={(e) => setFormData({ ...formData, articleNumber: e.target.value })}
                placeholder="z.B. ART-1234"
                className="w-full bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Menge</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="100"
                  className="w-full bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Produktgruppe</label>
                <select
                  value={formData.productGroup}
                  onChange={(e) => setFormData({ ...formData, productGroup: e.target.value })}
                  className="w-full bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500 transition-colors"
                >
                  {productGroups.map(group => (
                    <option key={group} value={group}>{group}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="text-xs text-slate-400 block mb-1">Palette auswählen</label>
            <select
              value={formData.palletId}
              onChange={(e) => setFormData({ ...formData, palletId: e.target.value })}
              className="w-full bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-sky-500 transition-colors"
            >
              <option value="">-- Palette wählen --</option>
              {storedPallets.slice(0, 20).map(pallet => (
                <option key={pallet.id} value={pallet.id}>
                  {pallet.id} - {pallet.articleNumber} ({pallet.productGroup})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 block mb-1">Priorität</label>
          <div className="flex gap-1">
            {priorities.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => setFormData({ ...formData, priority: p.value })}
                className={`flex-1 py-1.5 text-xs rounded-md transition-all ${
                  formData.priority === p.value
                    ? 'bg-slate-700 ' + p.color
                    : 'bg-slate-800/50 text-slate-500 hover:text-slate-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className={`w-full py-2.5 rounded-lg font-medium transition-all ${
            orderType === 'inbound'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
              : 'bg-amber-500 hover:bg-amber-600 text-white'
          }`}
        >
          Auftrag erstellen
        </button>
      </form>

      {/* Active Orders */}
      {activeOrders.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-slate-400">Aktive Aufträge</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {activeOrders.map(order => (
              <div
                key={order.id}
                className="flex items-center justify-between bg-slate-800/50 rounded-lg px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    order.status === 'pending' ? 'bg-slate-400' :
                    order.status === 'in_progress' ? 'bg-sky-400 animate-pulse' :
                    'bg-emerald-400'
                  }`} />
                  <span className="text-sm text-white">{order.id.slice(-8)}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  order.type === 'inbound'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-amber-500/20 text-amber-400'
                }`}>
                  {order.type === 'inbound' ? 'Ein' : 'Aus'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
