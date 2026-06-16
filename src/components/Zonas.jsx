import { useState } from 'react'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { formatMoney } from '../lib/calculos'

export default function Zonas({ zonas, onChange }) {
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  async function guardar(e) {
    e.preventDefault()
    setError('')
    const payload = { nombre: form.nombre.trim(), costo: Number(form.costo) || 0 }
    const query = form.id
      ? supabase.from('zonas_envio').update(payload).eq('id', form.id)
      : supabase.from('zonas_envio').insert(payload)
    const { error: err } = await query
    if (err) {
      setError('No se pudo guardar: ' + err.message)
      return
    }
    setForm(null)
    onChange()
  }

  async function eliminar(zona) {
    if (!confirm(`¿Eliminar la zona "${zona.nombre}"?`)) return
    const { error: err } = await supabase.from('zonas_envio').delete().eq('id', zona.id)
    if (err) {
      alert('No se pudo eliminar: ' + err.message)
      return
    }
    onChange()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-3xl text-cafe-800">Zonas de envío</h1>
          <p className="text-sm text-cafe-800/60 mt-1">El costo que se suma al precio para productos con envío "según zona".</p>
        </div>
        <button
          onClick={() => { setForm({ nombre: '', costo: '' }); setError('') }}
          className="flex items-center gap-1.5 bg-canela-500 hover:bg-canela-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Nueva zona
        </button>
      </div>

      <div className="bg-white rounded-xl border border-canela-200/50 overflow-hidden max-w-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-kraft-100 text-left text-cafe-800/60 text-xs uppercase tracking-wide">
              <th className="px-4 py-3">Zona</th>
              <th className="px-4 py-3">Costo de envío</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {zonas.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-cafe-800/50">Agrega tu primera zona de envío.</td></tr>
            )}
            {zonas.map((z) => (
              <tr key={z.id} className="border-t border-kraft-100">
                <td className="px-4 py-3 font-medium text-cafe-800">{z.nombre}</td>
                <td className="px-4 py-3 tabular">{formatMoney(z.costo)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => { setForm({ ...z }); setError('') }} className="text-cafe-800/50 hover:text-canela-600 p-1"><Pencil size={15} /></button>
                  <button onClick={() => eliminar(z)} className="text-cafe-800/50 hover:text-alerta-500 p-1"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 bg-cafe-900/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={guardar} className="bg-white rounded-xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-cafe-800">{form.id ? 'Editar zona' : 'Nueva zona'}</h2>
              <button type="button" onClick={() => setForm(null)} className="text-cafe-800/40"><X size={18} /></button>
            </div>
            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Nombre de la zona</label>
            <input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Coyoacán, Foráneo..." className="w-full border border-canela-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            <label className="block text-xs font-medium text-cafe-800/60 mb-1">Costo de envío</label>
            <input required type="number" min="0" step="0.01" value={form.costo}
              onChange={(e) => setForm({ ...form, costo: e.target.value })}
              className="w-full border border-canela-200 rounded-lg px-3 py-2 mb-3 text-sm" />
            {error && <p className="text-alerta-500 text-xs mb-3">{error}</p>}
            <button type="submit" className="w-full bg-canela-500 hover:bg-canela-600 text-white rounded-lg py-2.5 text-sm font-medium">Guardar zona</button>
          </form>
        </div>
      )}
    </div>
  )
}
