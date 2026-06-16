import { useState } from 'react'
import { Plus, Pencil, Trash2, X, Truck, PackageCheck } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { CATEGORIAS_PRODUCTO, MARGEN_SUGERIDO, formatMoney, calcularDesglose } from '../lib/calculos'
import RecetaBuilder from './RecetaBuilder'

const VACIO = {
  nombre: '',
  categoria: CATEGORIAS_PRODUCTO[0],
  descripcion: '',
  margen_pct: MARGEN_SUGERIDO[CATEGORIAS_PRODUCTO[0]],
  envio_tipo: 'zona',
  costo_envio_incluido: '',
  activo: true,
}

export default function Productos({ productos, insumos, zonas, recetasPorProducto, onChange }) {
  const [form, setForm] = useState(null)
  const [receta, setReceta] = useState([])
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const insumosPorId = Object.fromEntries(insumos.map((i) => [i.id, i]))

  function abrirNuevo() {
    setForm({ ...VACIO })
    setReceta([])
    setError('')
  }

  function abrirEditar(producto) {
    setForm({ ...producto, costo_envio_incluido: producto.costo_envio_incluido || '' })
    setReceta((recetasPorProducto[producto.id] || []).map((r) => ({ insumo_id: r.insumo_id, cantidad: r.cantidad })))
    setError('')
  }

  async function guardar(e) {
    e.preventDefault()
    setGuardando(true)
    setError('')

    const payload = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      descripcion: form.descripcion?.trim() || null,
      margen_pct: Number(form.margen_pct) || 0,
      envio_tipo: form.envio_tipo,
      costo_envio_incluido: form.envio_tipo === 'incluido' ? Number(form.costo_envio_incluido) || 0 : 0,
      activo: form.activo,
      updated_at: new Date().toISOString(),
    }

    let productoId = form.id
    if (productoId) {
      const { error: err } = await supabase.from('productos').update(payload).eq('id', productoId)
      if (err) { setError('No se pudo guardar: ' + err.message); setGuardando(false); return }
    } else {
      const { data, error: err } = await supabase.from('productos').insert(payload).select('id').single()
      if (err) { setError('No se pudo guardar: ' + err.message); setGuardando(false); return }
      productoId = data.id
    }

    // Reemplazar receta completa: borrar y volver a insertar.
    await supabase.from('producto_insumos').delete().eq('producto_id', productoId)
    if (receta.length > 0) {
      const filas = receta.map((r) => ({ producto_id: productoId, insumo_id: r.insumo_id, cantidad: r.cantidad }))
      const { error: errReceta } = await supabase.from('producto_insumos').insert(filas)
      if (errReceta) { setError('Producto guardado, pero la receta falló: ' + errReceta.message); setGuardando(false); onChange(); return }
    }

    setGuardando(false)
    setForm(null)
    onChange()
  }

  async function eliminar(producto) {
    if (!confirm(`¿Eliminar "${producto.nombre}"?`)) return
    const { error: err } = await supabase.from('productos').delete().eq('id', producto.id)
    if (err) { alert('No se pudo eliminar: ' + err.message); return }
    onChange()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-3xl text-cafe-800">Productos</h1>
          <p className="text-sm text-cafe-800/60 mt-1">Desayunos, cajas con regalo y lo que armes con tus insumos.</p>
        </div>
        <button onClick={abrirNuevo} className="flex items-center gap-1.5 bg-canela-500 hover:bg-canela-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Nuevo producto
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {productos.length === 0 && (
          <p className="text-cafe-800/50 text-sm col-span-full text-center py-8">Aún no tienes productos. Crea el primero.</p>
        )}
        {productos.map((producto) => {
          const receta_p = (recetasPorProducto[producto.id] || []).map((r) => ({ insumo_id: r.insumo_id, cantidad: r.cantidad }))
          const desglose = calcularDesglose(producto, receta_p, insumosPorId, zonas)
          return (
            <div key={producto.id} className={`bg-white rounded-xl border border-canela-200/50 p-4 ${!producto.activo ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between mb-1">
                <div>
                  <p className="font-display text-lg text-cafe-800 leading-tight">{producto.nombre}</p>
                  <span className="text-xs text-canela-600 font-medium">{producto.categoria}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => abrirEditar(producto)} className="text-cafe-800/40 hover:text-canela-600 p-1"><Pencil size={14} /></button>
                  <button onClick={() => eliminar(producto)} className="text-cafe-800/40 hover:text-alerta-500 p-1"><Trash2 size={14} /></button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-cafe-800/50 mb-3">
                {producto.envio_tipo === 'incluido'
                  ? <><PackageCheck size={13} /> Envío incluido</>
                  : <><Truck size={13} /> Envío según zona</>}
                <span className="mx-1">·</span>
                Margen {producto.margen_pct}%
              </div>

              <div className="text-sm space-y-1 tabular">
                <div className="flex justify-between text-cafe-800/60">
                  <span>Costo</span><span>{formatMoney(desglose.costoTotal)}</span>
                </div>
                {desglose.tipo === 'incluido' ? (
                  <div className="flex justify-between font-medium text-cafe-800">
                    <span>Precio</span><span>{formatMoney(desglose.precioFinal)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between font-medium text-cafe-800">
                    <span>Precio base (+ envío)</span><span>{formatMoney(desglose.precioBase)}</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {form && (
        <div className="fixed inset-0 bg-cafe-900/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={guardar} className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-cafe-800">{form.id ? 'Editar producto' : 'Nuevo producto'}</h2>
              <button type="button" onClick={() => setForm(null)} className="text-cafe-800/40"><X size={18} /></button>
            </div>

            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Nombre</label>
            <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Desayuno apapacho chico" className="w-full border border-canela-200 rounded-lg px-3 py-2 mb-3 text-sm" />

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Categoría</label>
                <select value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value, margen_pct: MARGEN_SUGERIDO[e.target.value] })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm">
                  {CATEGORIAS_PRODUCTO.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Margen de ganancia (%)</label>
                <input required type="number" min="0" max="95" step="0.5" value={form.margen_pct}
                  onChange={(e) => setForm({ ...form, margen_pct: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>

            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Envío</label>
            <div className="flex gap-2 mb-3">
              <button type="button" onClick={() => setForm({ ...form, envio_tipo: 'zona' })}
                className={`flex-1 border rounded-lg py-2 text-sm ${form.envio_tipo === 'zona' ? 'border-canela-500 bg-canela-500/10 text-canela-700' : 'border-canela-200 text-cafe-800/60'}`}>
                Según zona
              </button>
              <button type="button" onClick={() => setForm({ ...form, envio_tipo: 'incluido' })}
                className={`flex-1 border rounded-lg py-2 text-sm ${form.envio_tipo === 'incluido' ? 'border-canela-500 bg-canela-500/10 text-canela-700' : 'border-canela-200 text-cafe-800/60'}`}>
                Incluido en el precio
              </button>
            </div>

            {form.envio_tipo === 'incluido' && (
              <div className="mb-3">
                <label className="block text-xs font-medium text-cafe-800/60 mb-1">Costo de envío que vas a absorber</label>
                <input required type="number" min="0" step="0.01" value={form.costo_envio_incluido}
                  onChange={(e) => setForm({ ...form, costo_envio_incluido: e.target.value })}
                  className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm" />
                <p className="text-xs text-cafe-800/40 mt-1">Se suma al costo antes de calcular el margen, para que el envío "gratis" no te quite ganancia.</p>
              </div>
            )}

            <div className="mb-4">
              <RecetaBuilder insumos={insumos} receta={receta} onChangeReceta={setReceta} />
            </div>

            <label className="flex items-center gap-2 mb-4 text-sm text-cafe-800/70">
              <input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} />
              Producto activo (visible en la calculadora)
            </label>

            {error && <p className="text-alerta-500 text-xs mb-3">{error}</p>}

            <button disabled={guardando} type="submit"
              className="w-full bg-canela-500 hover:bg-canela-600 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-50">
              {guardando ? 'Guardando…' : 'Guardar producto'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
