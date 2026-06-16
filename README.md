# Apapacho · Costeo e inventario

App para llevar el costo, inventario y precio de venta de tus productos
de Apapacho (desayunos, cajas con regalo y, más adelante, flores).

## Qué hace

- **Insumos**: registra cada envase, caja, florero, etc. con su costo y
  el stock que tienes. Te avisa cuando algo está en stock mínimo.
- **Productos**: armas la "receta" de cada producto (qué insumos y
  cuánto usa). El costo se calcula solo, sumando los insumos de la receta.
- **Calculadora**: te muestra el desglose completo — costo, margen,
  envío y precio final — de cualquier producto.
- **Zonas de envío**: defines tus zonas y su costo, para productos cuyo
  envío "según zona" se cobra aparte.
- **Vender**: registras una venta y el sistema descuenta automáticamente
  el stock de los insumos usados.

### Cómo se calcula el precio

Se usa **margen de ganancia sobre el precio final** (no sobre el costo):

```
Precio = Costo / (1 - margen%)
```

Ejemplo: costo $50, margen 45% → precio = 50 / 0.55 = **$90.91**.
De esos $90.91, $40.91 son ganancia (45% del precio, como pediste).

Para productos con envío **incluido**, el costo de envío se suma al
costo antes de calcular el margen, para que el "envío gratis" no te
quite ganancia. Para envío **según zona**, el costo de la zona se suma
aparte, sin margen, al precio base.

## 1. Crear tu proyecto de Supabase

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta con tu
   correo de Apapacho.
2. Crea un **New project** (elige una contraseña de base de datos y
   guárdala en un lugar seguro).
3. Cuando esté listo, ve a **SQL Editor → New query**, pega todo el
   contenido de `schema.sql` (incluido en este proyecto) y dale **Run**.
   Esto crea todas las tablas, la función de ventas y los permisos.
4. Ve a **Settings → API** y copia el **Project URL** y la **anon public key**.

## 2. Configurar el proyecto

```bash
npm install
cp .env.example .env
```

Abre `.env` y pega tu URL y anon key:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

## 3. Correrlo en tu computadora

```bash
npm run dev
```

Abre la dirección que te muestre en la terminal (normalmente
`http://localhost:5173`).

## 4. Subirlo a Vercel

1. Sube esta carpeta a un repositorio de GitHub (o usa `vercel` CLI
   directo desde la carpeta).
2. En [vercel.com](https://vercel.com), importa el repositorio.
3. En **Environment Variables**, agrega `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY` con los mismos valores de tu `.env`.
4. Deploy. Listo, ya tienes tu app en línea.

## Notas

- Esta app está pensada para uso **interno** (tú y tu equipo), por eso
  el acceso a la base de datos no pide usuario/contraseña. No compartas
  el link públicamente sin agregar un login si en el futuro lo necesitas.
- Cuando agregues flores como categoría nueva, no necesitas tocar nada
  de código: solo crea los insumos (floreros, etc.) y el producto con
  su receta, igual que con los desayunos.
