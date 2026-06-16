import { useState, useEffect, useCallback } from 'react'
import { AlertTriangle } from 'lucide-react'
import { supabase } from './lib/supabaseClient'
import Sidebar from './components/Sidebar'
import Calculadora from './components/Calculadora'
import Insumos from './components/Insumos'
import Productos from './components/Productos'
import Zonas from './components/Zonas'
import Vender from './components/Vender'

export default function App() {
  const [tab, setTab] = useState('calculadora')
  const [insumos, setInsumos] = useState([])
  const [productos, setProductos] = useState([])
  const [zonas, setZonas] = useState([])
  const [recetas, setRecetas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState('')

  const cargarTodo = useCallback(async () => {
    setErrorCarga('')
    const [r1, r2, r3, r4] = await Promise.all([
      supabase.from('insumos').select('*').order('nombre'),
      supabase.from('productos').select('*').order('nombre'),
      supabase.from('zonas_envio').select('*').order('costo'),
      supabase.from('producto_insumos').select('*'),
    ])
    const err = r1.error || r2.error || r3.error || r4.error
    if (err) {
      setErrorCarga(err.message)
    } else {
      setInsumos(r1.data || [])
      setProductos(r2.data || [])
      setZonas(r3.data || [])
      setRecetas(r4.data || [])
    }
    setCargando(false)
  }, [])

  useEffect(() => { cargarTodo() }, [cargarTodo])

  const recetasPorProducto = recetas.reduce((acc, r) => {
    if (!acc[r.producto_id]) acc[r.producto_id] = []
    acc[r.producto_id].push(r)
    return acc
  }, {})

  const insumosBajos = insumos.filter((i) => Number(i.stock_actual) <= Number(i.stock_minimo))

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-kraft-50">
      <Sidebar active={tab} onChange={setTab} />

      <main className="flex-1 p-5 md:p-8 max-w-5xl">
        {cargando && <p className="text-cafe-800/50 text-sm">Cargando…</p>}

        {errorCarga && (
          <div className="bg-alerta-500/10 border border-alerta-500/30 text-alerta-500 rounded-lg px-4 py-3 text-sm mb-5">
            No se pudo conectar con Supabase: {errorCarga}
            <br />Revisa tu archivo .env (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) y que ya corriste schema.sql.
          </div>
        )}

        {!cargando && !errorCarga && insumosBajos.length > 0 && tab !== 'insumos' && (
          <button onClick={() => setTab('insumos')}
            className="flex items-center gap-2 bg-alerta-500/10 text-alerta-500 rounded-lg px-4 py-2.5 text-sm mb-5 w-full text-left">
            <AlertTriangle size={16} />
            {insumosBajos.length === 1
              ? `"${insumosBajos[0].nombre}" está en stock mínimo o por debajo.`
              : `${insumosBajos.length} insumos están en stock mínimo o por debajo.`}
          </button>
        )}

        {!cargando && !errorCarga && (
          <>
            {tab === 'calculadora' && <Calculadora productos={productos} insumos={insumos} zonas={zonas} recetasPorProducto={recetasPorProducto} />}
            {tab === 'insumos' && <Insumos insumos={insumos} onChange={cargarTodo} />}
            {tab === 'productos' && <Productos productos={productos} insumos={insumos} zonas={zonas} recetasPorProducto={recetasPorProducto} onChange={cargarTodo} />}
            {tab === 'zonas' && <Zonas zonas={zonas} onChange={cargarTodo} />}
            {tab === 'vender' && <Vender productos={productos} insumos={insumos} zonas={zonas} recetasPorProducto={recetasPorProducto} onChange={cargarTodo} />}
          </>
        )}
      </main>
    </div>
  )
}
