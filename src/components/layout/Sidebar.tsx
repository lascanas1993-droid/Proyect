'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Building2, Users, Briefcase,
  ListChecks, Calendar, BarChart2, Receipt,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const nav = [
  { label: 'Dashboard',     href: '/',             icon: LayoutDashboard, section: 'Principal' },
  { label: 'Propiedades',   href: '/properties',   icon: Building2,       section: 'Gestión' },
  { label: 'Trabajadores',  href: '/workers',      icon: Users,           section: 'Gestión' },
  { label: 'Trabajos',      href: '/jobs',         icon: Briefcase,       section: 'Gestión' },
  { label: 'Asignaciones',  href: '/assignments',  icon: ListChecks,      section: 'Gestión' },
  { label: 'Calendario',    href: '/calendar',     icon: Calendar,        section: 'Herramientas' },
  { label: 'Reportes',      href: '/reports',      icon: BarChart2,       section: 'Herramientas' },
  { label: 'Invoices',      href: '/invoices',     icon: Receipt,         section: 'Herramientas' },
]

export function Sidebar() {
  const path = usePathname()
  const sections = [...new Set(nav.map((n) => n.section))]

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-white border-r border-gray-200 flex flex-col z-40">
      <div className="px-4 py-5 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-none">WorkManager</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Gestión de propiedades</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {sections.map((section) => (
          <div key={section} className="mb-3">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-1">
              {section}
            </p>
            {nav
              .filter((n) => n.section === section)
              .map(({ label, href, icon: Icon }) => {
                const active = path === href || (href !== '/' && path.startsWith(href))
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all mb-0.5',
                      active
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                    )}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </Link>
                )
              })}
          </div>
        ))}
      </nav>
    </aside>
  )
}
