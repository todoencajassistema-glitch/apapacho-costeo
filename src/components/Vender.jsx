import { useState, useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { formatMoney, calcularDesglose } from '../lib/calculos'

export default function Vender({ productos, insumos, zonas, recetasPorProducto, onChange }) {
  const activos = productos.filter((p) => p.activo)
  const [productoId, setProductoId] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [zonaId, setZonaId] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!productoId && activos.length > 0) setProductoId(activos[0].id)
  }, [activos, productoId])

  const insumosPorId = Object.fromEntries(insumos.map((i) => [i.id, i]))
  const producto = activos.find((p) => p.id === productoId)
  const receta = producto ? (recetasPorProducto[producto.id] || []) : []
  const desglose = producto ? calcularDesglose(producto, receta, insumosPorId, zonas) : null

  let precioUnitario = 0
  if (desglose) {
    if (desglose.tipo === 'incluido') {
      precioUnitario = desglose.precioFinal
    } else {
      const zona = zonas.find((z) => z.id === zonaId)
      precioUnitario = desglose.precioBase + (zona ? Number(zona.costo) : 0)
    }
  }

  const cant = Number(cantidad) || 0
  const precioTotal = precioUnitario * cant
  const costoTotal = desglose ? desglose.costoTotal * cant : 0

  const faltaZona = desglose?.tipo === 'zona' && !zonaId

  async function registrarVenta() {
    if (!producto || cant <= 0 || faltaZona) return
    setGuardando(true)
    setError('')
    setMensaje('')
    const { error: err } = await supabase.rpc('fn_registrar_venta', {
      p_producto_id: producto.id,
      p_cantidad: cant,
      p_zona_id: zonaId || null,
      p_costo_total: costoTotal,
      p_precio_cobrado: precioTotal,
    })
    setGuardando(false)
    if (err) {
      setError('No se pudo registrar la venta: ' + err.message)
      return
    }
    setMensaje(`Venta registrada: ${cant} × ${producto.nombre} por ${formatMoney(precioTotal)}.`)
    setCantidad('1')
    onChange()
  }

  return (
    <div className="max-w-md">
      <div className="mb-5">
        <h1 className="font-display text-3xl text-cafe-800">Vender</h1>
        <p className="text-sm text-cafe-800/60 mt-1">Registra una venta y descuenta el stock de insumos usados automáticamente.</p>
      </div>

      {activos.length === 0 ? (
        <p className="text-cafe-800/50 text-sm">Crea un producto activo primero.</p>
      ) : (
        <div className="bg-white rounded-xl border border-canela-200/50 p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Producto</label>
            <select value={productoId} onChange={(e) => { setProductoId(e.target.value); setZonaId(''); setMensaje('') }}
              className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm">
              {activos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Cantidad</label>
            <input type="number" min="1" step="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)}
              className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm tabular" />
          </div>

          {desglose?.tipo === 'zona' && (
            <div>
              <label className="block text-xs font-medium text-cafe-800/60 mb-1">Zona de envío</label>
              <select value={zonaId} onChange={(e) => setZonaId(e.target.value)}
                className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Selecciona zona…</option>
                {zonas.map((z) => <option key={z.id} value={z.id}>{z.nombre} (+{formatMoney(z.costo)})</option>)}
              </select>
            </div>
          )}

          <div className="border-t border-dashed border-canela-200 pt-3 text-sm space-y-1 tabular">
            <div className="flex justify-between text-cafe-800/60"><span>Precio unitario</span><span>{formatMoney(precioUnitario)}</span></div>
            <div className="flex justify-between text-lg font-medium text-canela-700"><span>Total a cobrar</span><span>{formatMoney(precioTotal)}</span></div>
          </div>

          {error && <p className="text-alerta-500 text-xs">{error}</p>}
          {mensaje && <p className="text-salvia-600 text-xs flex items-center gap-1"><CheckCircle2 size={14} />{mensaje}</p>}

          <button onClick={registrarVenta} disabled={guardando || faltaZona || cant <= 0}
            className="w-full bg-canela-500 hover:bg-canela-600 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-50">
            {guardando ? 'Registrando…' : 'Registrar venta'}
          </button>
        </div>
      )}
    </div>
  )
}
