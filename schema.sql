-- ============================================================
-- Apapacho · Sistema de costeo e inventario
-- Esquema de base de datos para Supabase
--
-- Cómo usarlo:
-- 1. Crea tu proyecto en https://supabase.com
-- 2. Ve a "SQL Editor" -> "New query"
-- 3. Pega TODO este archivo y dale "Run"
-- 4. Ve a Settings -> API y copia tu "Project URL" y "anon public key"
--    para pegarlos en tu archivo .env (ver .env.example)
-- ============================================================

create extension if not exists "pgcrypto";

-- Insumos: envases, cajas, floreros, listones, etc.
create table if not exists insumos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  categoria text not null default 'Otro',
  unidad text not null default 'pieza',
  costo_unitario numeric(10,2) not null default 0,
  stock_actual numeric(10,2) not null default 0,
  stock_minimo numeric(10,2) not null default 0,
  proveedor text,
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Zonas de envío (para productos con envío "según zona")
create table if not exists zonas_envio (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  costo numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

-- Productos: desayunos, cajas con regalo, flores...
create table if not exists productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  categoria text not null default 'Desayuno',
  descripcion text,
  margen_pct numeric(5,2) not null default 45,
  envio_tipo text not null default 'zona' check (envio_tipo in ('incluido','zona')),
  costo_envio_incluido numeric(10,2) not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Receta: qué insumos y cuánta cantidad usa cada producto
create table if not exists producto_insumos (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references productos(id) on delete cascade,
  insumo_id uuid not null references insumos(id) on delete cascade,
  cantidad numeric(10,3) not null default 1
);

-- Historial de movimientos de stock (entradas, salidas por venta, ajustes)
create table if not exists movimientos_inventario (
  id uuid primary key default gen_random_uuid(),
  insumo_id uuid references insumos(id) on delete set null,
  tipo text not null check (tipo in ('entrada','salida','ajuste')),
  cantidad numeric(10,3) not null,
  motivo text,
  created_at timestamptz not null default now()
);

-- Ventas registradas
create table if not exists ventas (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid references productos(id) on delete set null,
  cantidad numeric(10,2) not null default 1,
  zona_id uuid references zonas_envio(id),
  costo_total numeric(10,2),
  precio_cobrado numeric(10,2),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Función para registrar una venta de forma atómica: guarda la
-- venta, descuenta cada insumo de la receta según la cantidad
-- vendida, y deja registro en movimientos_inventario.
-- ------------------------------------------------------------
create or replace function fn_registrar_venta(
  p_producto_id uuid,
  p_cantidad numeric,
  p_zona_id uuid,
  p_costo_total numeric,
  p_precio_cobrado numeric
) returns uuid as $$
declare
  v_venta_id uuid;
  r record;
begin
  insert into ventas (producto_id, cantidad, zona_id, costo_total, precio_cobrado)
  values (p_producto_id, p_cantidad, p_zona_id, p_costo_total, p_precio_cobrado)
  returning id into v_venta_id;

  for r in
    select insumo_id, cantidad as cantidad_receta
    from producto_insumos
    where producto_id = p_producto_id
  loop
    update insumos
    set stock_actual = stock_actual - (r.cantidad_receta * p_cantidad),
        updated_at = now()
    where id = r.insumo_id;

    insert into movimientos_inventario (insumo_id, tipo, cantidad, motivo)
    values (r.insumo_id, 'salida', r.cantidad_receta * p_cantidad, 'Venta ' || v_venta_id);
  end loop;

  return v_venta_id;
end;
$$ language plpgsql security definer;

-- ------------------------------------------------------------
-- Seguridad: habilitamos RLS y permitimos acceso completo con
-- la anon key. Esto es correcto para una herramienta INTERNA de
-- un solo negocio (tú/tu equipo) que no se comparte públicamente.
-- Si en el futuro esta app fuera pública, habría que cambiar
-- estas políticas por reglas más estrictas.
-- ------------------------------------------------------------
alter table insumos enable row level security;
alter table zonas_envio enable row level security;
alter table productos enable row level security;
alter table producto_insumos enable row level security;
alter table movimientos_inventario enable row level security;
alter table ventas enable row level security;

create policy "anon_all_insumos" on insumos for all using (true) with check (true);
create policy "anon_all_zonas" on zonas_envio for all using (true) with check (true);
create policy "anon_all_productos" on productos for all using (true) with check (true);
create policy "anon_all_producto_insumos" on producto_insumos for all using (true) with check (true);
create policy "anon_all_movimientos" on movimientos_inventario for all using (true) with check (true);
create policy "anon_all_ventas" on ventas for all using (true) with check (true);

grant execute on function fn_registrar_venta to anon, authenticated;

-- Zonas de ejemplo, edítalas o bórralas desde la pestaña "Zonas de envío"
insert into zonas_envio (nombre, costo) values
  ('CDMX (entrega local)', 0),
  ('Zona Metropolitana', 80),
  ('Resto de la República', 150)
on conflict (nombre) do nothing;
