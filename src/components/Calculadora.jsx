import { useState, useEffect } from 'react'
import { formatMoney, calcularDesglose } from '../lib/calculos'

export default function Calculadora({ productos, insumos, zonas, recetasPorProducto }) {
  const activos = productos.filter((p) => p.activo)
  const [productoId, setProductoId] = useState('')

  useEffect(() => {
    if (!productoId && activos.length > 0) setProductoId(activos[0].id)
  }, [activos, productoId])

  const insumosPorId = Object.fromEntries(insumos.map((i) => [i.id, i]))
  const producto = activos.find((p) => p.id === productoId)
  const receta = producto ? (recetasPorProducto[producto.id] || []) : []
  const desglose = producto ? calcularDesglose(producto, receta, insumosPorId, zonas) : null

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-3xl text-cafe-800">Calculadora</h1>
        <p className="text-sm text-cafe-800/60 mt-1">El desglose de costo, margen y precio de cada producto.</p>
      </div>

      {activos.length === 0 ? (
        <p className="text-cafe-800/50 text-sm">Crea un producto activo en la pestaña "Productos" para ver su cálculo aquí.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Producto</label>
            <select value={productoId} onChange={(e) => setProductoId(e.target.value)}
              className="w-full border border-canela-200 rounded-lg px-3 py-2 text-sm bg-white">
              {activos.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>

            {producto && receta.length === 0 && (
              <p className="text-xs text-alerta-500 mt-3">Este producto no tiene receta de insumos asignada todavía. Edítalo en "Productos".</p>
            )}

            {producto && receta.length > 0 && (
              <div className="mt-4 bg-white rounded-xl border border-canela-200/50 divide-y divide-kraft-100">
                {receta.map((r) => {
                  const insumo = insumosPorId[r.insumo_id]
                  if (!insumo) return null
                  return (
                    <div key={r.insumo_id} className="flex justify-between px-4 py-2.5 text-sm">
                      <span className="text-cafe-800/70">{insumo.nombre} <span className="text-cafe-800/40">× {r.cantidad}</span></span>
                      <span className="tabular text-cafe-800">{formatMoney(insumo.costo_unitario * r.cantidad)}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {desglose && (
            <div className="recibo rounded-lg p-6 pt-8 shadow-sm font-display">
              <p className="text-xs uppercase tracking-widest text-cafe-800/40 mb-1 font-body">Apapacho</p>
              <p className="text-xl text-cafe-800 mb-4">{producto.nombre}</p>

              <div className="font-body text-sm space-y-2 tabular">
                <div className="flex justify-between text-cafe-800/60">
                  <span>Costo de insumos</span><span>{formatMoney(desglose.costoInsumos)}</span>
                </div>

                {desglose.tipo === 'incluido' ? (
                  <>
                    <div className="flex justify-between text-cafe-800/60">
                      <span>Envío (incluido)</span><span>{formatMoney(desglose.costoEnvio)}</span>
                    </div>
                    <div className="flex justify-between text-cafe-800/80 border-t border-dashed border-canela-200 pt-2">
                      <span>Costo total</span><span>{formatMoney(desglose.costoTotal)}</span>
                    </div>
                    <div className="flex justify-between text-cafe-800/60">
                      <span>Ganancia ({producto.margen_pct}%)</span><span>{formatMoney(desglose.ganancia)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-medium text-canela-700 border-t border-canela-200 pt-2 mt-1">
                      <span>Precio final</span><span>{formatMoney(desglose.precioFinal)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between text-cafe-800/60">
                      <span>Ganancia ({producto.margen_pct}%)</span><span>{formatMoney(desglose.gananciaBase)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-medium text-canela-700 border-t border-canela-200 pt-2 mt-1">
                      <span>Precio base</span><span>{formatMoney(desglose.precioBase)}</span>
                    </div>

                    <p className="text-xs text-cafe-800/40 pt-3 font-body uppercase tracking-wide">+ envío según zona</p>
                    {desglose.porZona.map(({ zona, precioFinal }) => (
                      <div key={zona.id} className="flex justify-between text-cafe-800/80">
                        <span>{zona.nombre}</span><span>{formatMoney(precioFinal)}</span>
                      </div>
                    ))}
                    {zonas.length === 0 && <p className="text-xs text-alerta-500 font-body">Agrega zonas de envío en su pestaña.</p>}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
