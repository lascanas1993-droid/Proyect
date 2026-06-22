# WorkManager

Gestión de propiedades, trabajadores, trabajos y asignaciones.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Estilos | Tailwind CSS |
| Base de datos | Supabase (PostgreSQL) |
| Deploy | Vercel |

---

## 1. Configurar Supabase

1. Crea una cuenta en [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Ve a **SQL Editor → New Query**
4. Pega y ejecuta el contenido de `supabase/schema.sql`
5. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon / public key`

---

## 2. Variables de entorno

Crea el archivo `.env.local` en la raíz del proyecto:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## 3. Instalar y correr localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

---

## 4. Deploy en Vercel

### Opción A — Desde la interfaz web (más fácil)

1. Sube tu código a GitHub:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/tu-usuario/workmanager.git
   git push -u origin main
   ```

2. Ve a [vercel.com](https://vercel.com) → **Add New Project**
3. Importa tu repositorio de GitHub
4. En **Environment Variables** agrega:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Haz clic en **Deploy** ✅

### Opción B — CLI

```bash
npm i -g vercel
vercel
# Sigue las instrucciones en consola
```

---

## Estructura del proyecto

```
workmanager/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Dashboard
│   │   ├── properties/page.tsx   # Propiedades
│   │   ├── workers/page.tsx      # Trabajadores
│   │   ├── jobs/page.tsx         # Trabajos
│   │   ├── assignments/page.tsx  # Asignaciones
│   │   ├── calendar/page.tsx     # Calendario interactivo
│   │   ├── reports/page.tsx      # Reportes
│   │   ├── invoices/page.tsx     # Invoices
│   │   ├── layout.tsx            # Layout con sidebar
│   │   └── globals.css           # Estilos globales
│   ├── components/
│   │   ├── layout/Sidebar.tsx    # Navegación lateral
│   │   └── ui/index.tsx          # Componentes reutilizables
│   ├── lib/
│   │   ├── supabase.ts           # Cliente Supabase
│   │   ├── api.ts                # Todas las funciones de BD
│   │   └── utils.ts              # Utilidades y formateo
│   └── types/index.ts            # Tipos TypeScript
├── supabase/
│   └── schema.sql                # SQL para crear tablas
├── .env.local.example            # Template de variables
└── README.md
```

---

## Módulos

| Módulo | Descripción |
|--------|-------------|
| Dashboard | Stats, trabajos recientes, gráfico por estado |
| Propiedades | CRUD: nombre y dirección |
| Trabajadores | CRUD: nombre y teléfono |
| Trabajos | CRUD: propiedad, apt, cuartos, fecha, tarea, valor, estado |
| Asignaciones | Asigna múltiples trabajos a un trabajador (muchos-a-muchos) + vista previa del mensaje |
| Calendario | Vista mensual interactiva, clic para crear/editar |
| Reportes | Filtro por trabajador y rango de fechas |
| Invoices | Factura imprimible por trabajo |
