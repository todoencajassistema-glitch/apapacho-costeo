import { useState } from 'react'
import { Plus, Pencil, Trash2, X, PackagePlus } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { CATEGORIAS_INSUMO, formatMoney } from '../lib/calculos'
import StockBadge from './StockBadge'

const VACIO = {
  nombre: '',
  categoria: CATEGORIAS_INSUMO[0],
  unidad: 'pieza',
  costo_unitario: '',
  stock_actual: '',
  stock_minimo: '',
  proveedor: '',
  notas: '',
}

export default function Insumos({ insumos, onChange }) {
  const [form, setForm] = useState(null) // null = cerrado, {} = nuevo, {...} = editando
  const [entradaId, setEntradaId] = useState(null)
  const [entradaCantidad, setEntradaCantidad] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  function abrirNuevo() {
    setForm({ ...VACIO })
    setError('')
  }

  function abrirEditar(insumo) {
    setForm({ ...insumo })
    setError('')
  }

  async function guardar(e) {
    e.preventDefault()
    setGuardando(true)
    setError('')
    const payload = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      unidad: form.unidad.trim() || 'pieza',
      costo_unitario: Number(form.costo_unitario) || 0,
      stock_actual: Number(form.stock_actual) || 0,
      stock_minimo: Number(form.stock_minimo) || 0,
      proveedor: form.proveedor?.trim() || null,
      notas: form.notas?.trim() || null,
      updated_at: new Date().toISOString(),
    }
    const query = form.id
      ? supabase.from('insumos').update(payload).eq('id', form.id)
      : supabase.from('insumos').insert(payload)
    const { error: err } = await query
    setGuardando(false)
    if (err) {
      setError('No se pudo guardar: ' + err.message)
      return
    }
    setForm(null)
    onChange()
  }

  async function eliminar(insumo) {
    if (!confirm(`¿Eliminar "${insumo.nombre}"? Esto no se puede deshacer.`)) return
    const { error: err } = await supabase.from('insumos').delete().eq('id', insumo.id)
    if (err) {
      alert('No se pudo eliminar: ' + err.message + '\n(Puede que esté usado en una receta).')
      return
    }
    onChange()
  }

  async function registrarEntrada(insumo) {
    const cantidad = Number(entradaCantidad)
    if (!cantidad || cantidad <= 0) return
    const { error: err } = await supabase
      .from('insumos')
      .update({ stock_actual: Number(insumo.stock_actual) + cantidad, updated_at: new Date().toISOString() })
      .eq('id', insumo.id)
    if (!err) {
      await supabase.from('movimientos_inventario').insert({
        insumo_id: insumo.id,
        tipo: 'entrada',
        cantidad,
        motivo: 'Compra / reabasto',
      })
    }
    setEntradaId(null)
    setEntradaCantidad('')
    onChange()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-3xl text-cafe-800">Insumos</h1>
          <p className="text-sm text-cafe-800/60 mt-1">Envases, cajas, floreros y todo lo que usas para armar tus productos.</p>
        </div>
        <button
          onClick={abrirNuevo}
          className="flex items-center gap-1.5 bg-canela-500 hover:bg-canela-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Nuevo insumo
        </button>
      </div>

      <div className="bg-white rounded-xl border border-canela-200/50 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-kraft-100 text-left text-cafe-800/60 text-xs uppercase tracking-wide">
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Costo / unidad</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {insumos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-cafe-800/50">
                  Aún no tienes insumos registrados. Agrega el primero.
                </td>
              </tr>
            )}
            {insumos.map((insumo) => (
              <tr key={insumo.id} className="border-t border-kraft-100">
                <td className="px-4 py-3 font-medium text-cafe-800">{insumo.nombre}</td>
                <td className="px-4 py-3 text-cafe-800/70">{insumo.categoria}</td>
                <td className="px-4 py-3 tabular">{formatMoney(insumo.costo_unitario)} / {insumo.unidad}</td>
                <td className="px-4 py-3">
                  {entradaId === insumo.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        autoFocus
                        type="number"
                        min="0"
                        step="any"
                        value={entradaCantidad}
                        onChange={(e) => setEntradaCantidad(e.target.value)}
                        placeholder="cantidad"
                        className="w-20 border border-canela-200 rounded px-2 py-1 text-sm"
                      />
                      <button onClick={() => registrarEntrada(insumo)} className="text-salvia-600 text-xs font-medium px-2 py-1">Sumar</button>
                      <button onClick={() => setEntradaId(null)} className="text-cafe-800/40 px-1"><X size={14} /></button>
                    </div>
                  ) : (
                    <button onClick={() => { setEntradaId(insumo.id); setEntradaCantidad('') }} className="flex items-center gap-1.5">
                      <StockBadge actual={insumo.stock_actual} minimo={insumo.stock_minimo} unidad={insumo.unidad} />
                      <PackagePlus size={14} className="text-cafe-800/30" />
                    </button>
                  )}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => abrirEditar(insumo)} className="text-cafe-800/50 hover:text-canela-600 p-1"><Pencil size={15} /></button>
                  <button onClick={() => eliminar(insumo)} className="text-cafe-800/50 hover:text-alerta-500 p-1"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 bg-cafe-900/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={guardar} className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-cafe-800">{form.id ? 'Editar insumo' : 'Nuevo insumo'}</h2>
              <button type="button" onClick={() => setForm(null)} className="text-cafe-800/40"><X size={18} /></button>
            </div>

            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Nombre</label>
            <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Caja kraft 20x15x10" className="w-full border border-canela-200 rounded-lg px-3 py-2 mb-3 text-sm" />

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Categoría</label>
                <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm">
                  {CATEGORIAS_INSUMO.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Unidad</label>
                <input value={form.unidad} onChange={(e) => setForm({ ...form, unidad: e.target.value })}
                  placeholder="pieza, metro..." className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Costo unitario</label>
                <input required type="number" min="0" step="0.01" value={form.costo_unitario}
                  onChange={(e) => setForm({ ...form, costo_unitario: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Stock actual</label>
                <input type="number" min="0" step="any" value={form.stock_actual}
                  onChange={(e) => setForm({ ...form, stock_actual: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Stock mínimo</label>
                <input type="number" min="0" step="any" value={form.stock_minimo}
                  onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>

            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Proveedor (opcional)</label>
            <input value={form.proveedor || ''} onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
              className="w-full border border-canela-200 rounded-lg px-3 py-2 mb-3 text-sm" />

            {error && <p className="text-alerta-500 text-xs mb-3">{error}</p>}

            <button disabled={guardando} type="submit"
              className="w-full bg-canela-500 hover:bg-canela-600 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-50">
              {guardando ? 'Guardando…' : 'Guardar insumo'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
