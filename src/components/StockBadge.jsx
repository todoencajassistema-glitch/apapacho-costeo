import { AlertTriangle } from 'lucide-react'

export default function StockBadge({ actual, minimo, unidad }) {
  const bajo = Number(actual) <= Number(minimo)
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium tabular
        ${bajo ? 'bg-alerta-500/10 text-alerta-500' : 'bg-salvia-500/10 text-salvia-600'}`}
    >
      {bajo && <AlertTriangle size={12} />}
      {actual} {unidad}
    </span>
  )
}
