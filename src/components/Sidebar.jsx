import { Calculator, Package, Gift, Truck, ShoppingBag } from 'lucide-react'

const ITEMS = [
  { id: 'calculadora', label: 'Calculadora', icon: Calculator },
  { id: 'insumos', label: 'Insumos', icon: Package },
  { id: 'productos', label: 'Productos', icon: Gift },
  { id: 'zonas', label: 'Zonas de envío', icon: Truck },
  { id: 'vender', label: 'Vender', icon: ShoppingBag },
]

export default function Sidebar({ active, onChange }) {
  return (
    <nav className="md:w-56 md:flex-shrink-0 md:border-r border-canela-200/40 bg-kraft-100">
      <div className="px-5 py-6 hidden md:block">
        <p className="font-display text-2xl text-cafe-800 leading-none">Apapacho</p>
        <p className="text-xs text-cafe-800/60 mt-1 tracking-wide uppercase">Costeo · Inventario</p>
      </div>
      <ul className="flex md:flex-col overflow-x-auto md:overflow-visible">
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <li key={id} className="flex-shrink-0 md:flex-shrink">
              <button
                onClick={() => onChange(id)}
                className={`w-full flex items-center gap-2 px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap
                  ${isActive
                    ? 'bg-canela-500 text-white md:border-l-4 md:border-canela-700'
                    : 'text-cafe-800/70 hover:bg-canela-500/10 hover:text-cafe-800'
                  }`}
              >
                <Icon size={17} strokeWidth={2} />
                {label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
