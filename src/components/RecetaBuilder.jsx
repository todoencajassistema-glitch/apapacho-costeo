import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { formatMoney } from '../lib/calculos'

export default function RecetaBuilder({ insumos, receta, onChangeReceta }) {
  const [insumoId, setInsumoId] = useState('')
  const [cantidad, setCantidad] = useState('1')

  const insumosPorId = Object.fromEntries(insumos.map((i) => [i.id, i]))
  const disponibles = insumos.filter((i) => !receta.some((r) => r.insumo_id === i.id))

  function agregar() {
    if (!insumoId || !cantidad) return
    onChangeReceta([...receta, { insumo_id: insumoId, cantidad: Number(cantidad) }])
    setInsumoId('')
    setCantidad('1')
  }

  function quitar(insumo_id) {
    onChangeReceta(receta.filter((r) => r.insumo_id !== insumo_id))
  }

  function actualizarCantidad(insumo_id, nuevaCantidad) {
    onChangeReceta(receta.map((r) => (r.insumo_id === insumo_id ? { ...r, cantidad: Number(nuevaCantidad) } : r)))
  }

  const costoTotal = receta.reduce((sum, r) => {
    const insumo = insumosPorId[r.insumo_id]
    return sum + (insumo ? Number(insumo.costo_unitario) * Number(r.cantidad) : 0)
  }, 0)

  return (
    <div>
      <label className="block text-xs font-medium text-cafe-800/60 mb-1">Receta (qué insumos usa)</label>

      <div className="border border-canela-200 rounded-lg divide-y divide-kraft-100 mb-2">
        {receta.length === 0 && (
          <p className="text-xs text-cafe-800/40 px-3 py-3">Aún no agregas insumos a este producto.</p>
        )}
        {receta.map((r) => {
          const insumo = insumosPorId[r.insumo_id]
          if (!insumo) return null
          return (
            <div key={r.insumo_id} className="flex items-center gap-2 px-3 py-2 text-sm">
              <span className="flex-1 text-cafe-800">{insumo.nombre}</span>
              <input
                type="number" min="0" step="any" value={r.cantidad}
                onChange={(e) => actualizarCantidad(r.insumo_id, e.target.value)}
                className="w-16 border border-canela-200 rounded px-2 py-1 text-xs tabular"
              />
              <span className="text-xs text-cafe-800/50 w-8">{insumo.unidad}</span>
              <span className="text-xs text-cafe-800/60 w-20 text-right tabular">
                {formatMoney(insumo.costo_unitario * r.cantidad)}
              </span>
              <button type="button" onClick={() => quitar(r.insumo_id)} className="text-cafe-800/40 hover:text-alerta-500">
                <Trash2 size={14} />
              </button>
            </div>
          )
        })}
        {receta.length > 0 && (
          <div className="flex items-center justify-between px-3 py-2 text-xs font-medium bg-kraft-50">
            <span className="text-cafe-800/60">Costo de insumos</span>
            <span className="tabular text-cafe-800">{formatMoney(costoTotal)}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <select value={insumoId} onChange={(e) => setInsumoId(e.target.value)}
          className="flex-1 border border-canela-200 rounded-lg px-2 py-2 text-sm">
          <option value="">Selecciona un insumo…</option>
          {disponibles.map((i) => <option key={i.id} value={i.id}>{i.nombre}</option>)}
        </select>
        <input type="number" min="0" step="any" value={cantidad} onChange={(e) => setCantidad(e.target.value)}
          className="w-16 border border-canela-200 rounded-lg px-2 py-2 text-sm tabular" />
        <button type="button" onClick={agregar} disabled={!insumoId}
          className="bg-salvia-500 hover:bg-salvia-600 text-white rounded-lg px-3 disabled:opacity-40">
          <Plus size={16} />
        </button>
      </div>
    </div>
  )
}
