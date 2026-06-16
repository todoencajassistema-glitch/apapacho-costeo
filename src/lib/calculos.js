// Lógica de costeo y precio para Apapacho.
//
// Definición usada para "margen de ganancia": porcentaje del PRECIO
// final que es ganancia (no porcentaje sobre el costo / markup).
// Esto significa: Precio = Costo / (1 - margen)
// Ejemplo: costo $50, margen 45% -> precio = 50 / 0.55 = $90.91
// De cada $90.91 que cobras, $40.91 son ganancia (45% del precio).

export const CATEGORIAS_PRODUCTO = ['Desayuno', 'Caja con regalo', 'Flores', 'Otro']
export const CATEGORIAS_INSUMO = ['Envase', 'Caja', 'Empaque / decoración', 'Florería', 'Otro']

export const MARGEN_SUGERIDO = {
  Desayuno: 45,
  'Caja con regalo': 50,
  Flores: 55,
  Otro: 45,
}

export function formatMoney(value) {
  const n = Number(value) || 0
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n)
}

export function costoInsumosDeReceta(receta, insumosPorId) {
  return receta.reduce((sum, item) => {
    const insumo = insumosPorId[item.insumo_id]
    const costo = insumo ? Number(insumo.costo_unitario) : 0
    return sum + costo * Number(item.cantidad || 0)
  }, 0)
}

export function precioConMargen(costoTotal, margenPct) {
  const margen = Math.min(Math.max(Number(margenPct) || 0, 0), 95) / 100
  if (margen >= 1) return costoTotal
  return costoTotal / (1 - margen)
}

// Calcula el desglose completo de un producto: costo de insumos,
// costo de envío (si aplica incluido), precio base y -si el envío
// es "por zona"- el precio final para cada zona.
export function calcularDesglose(producto, receta, insumosPorId, zonas) {
  const costoInsumos = costoInsumosDeReceta(receta, insumosPorId)

  if (producto.envio_tipo === 'incluido') {
    const costoEnvio = Number(producto.costo_envio_incluido) || 0
    const costoTotal = costoInsumos + costoEnvio
    const precioFinal = precioConMargen(costoTotal, producto.margen_pct)
    const ganancia = precioFinal - costoTotal
    return {
      tipo: 'incluido',
      costoInsumos,
      costoEnvio,
      costoTotal,
      precioFinal,
      ganancia,
    }
  }

  // envío por zona: el costo de envío NO se mete al costo del producto,
  // se suma aparte (sin margen) para cada zona.
  const costoTotal = costoInsumos
  const precioBase = precioConMargen(costoTotal, producto.margen_pct)
  const gananciaBase = precioBase - costoTotal
  const porZona = (zonas || []).map((z) => ({
    zona: z,
    precioFinal: precioBase + Number(z.costo || 0),
  }))
  return {
    tipo: 'zona',
    costoInsumos,
    costoTotal,
    precioBase,
    gananciaBase,
    porZona,
  }
}
