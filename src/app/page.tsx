'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Briefcase, CheckCircle, Clock, DollarSign, Building2, Users, Plus, ArrowRight } from 'lucide-react'
import { jobsApi, propertiesApi, workersApi } from '@/lib/api'
import { StatCard, Badge, PageHeader } from '@/components/ui'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Job, Property, Worker } from '@/types'

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([jobsApi.getAll(), propertiesApi.getAll(), workersApi.getAll()])
      .then(([j, p, w]) => { setJobs(j); setProperties(p); setWorkers(w) })
      .finally(() => setLoading(false))
  }, [])

  const total = jobs.length
  const done = jobs.filter((j) => j.status === 'terminado').length
  const inProgress = jobs.filter((j) => j.status === 'proceso').length
  const totalValue = jobs.reduce((a, j) => a + (j.value || 0), 0)
  const recent = jobs.slice(0, 6)

  const barData = [
    { label: 'Inicio',     value: jobs.filter((j) => j.status === 'inicio').length,     color: 'bg-gray-300' },
    { label: 'En proceso', value: inProgress,                                             color: 'bg-amber-400' },
    { label: 'Terminado',  value: done,                                                   color: 'bg-green-400' },
  ]
  const maxBar = Math.max(1, ...barData.map((b) => b.value))

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Resumen general del sistema"
        action={
          <Link href="/jobs" className="btn btn-primary">
            <Plus className="w-4 h-4" /> Nuevo trabajo
          </Link>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatCard label="Trabajos"    value={total}                     icon={<Briefcase className="w-5 h-5" />} color="indigo" />
        <StatCard label="Terminados"  value={done}                      icon={<CheckCircle className="w-5 h-5" />} color="green" />
        <StatCard label="En proceso"  value={inProgress}                icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard label="Valor total" value={formatCurrency(totalValue)} icon={<DollarSign className="w-5 h-5" />} color="indigo" />
        <StatCard label="Propiedades" value={properties.length}         icon={<Building2 className="w-5 h-5" />} color="indigo" />
        <StatCard label="Trabajadores" value={workers.length}           icon={<Users className="w-5 h-5" />} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent jobs */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Trabajos recientes</h2>
            <Link href="/jobs" className="text-xs text-indigo-600 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="p-6 text-center text-sm text-gray-400">Cargando...</div>
          ) : recent.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400">Sin trabajos aún</div>
          ) : (
            <div>
              {recent.map((j) => (
                <div key={j.id} className="flex items-center justify-between px-5 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {j.property?.name} · Apt {j.apt_number}
                    </p>
                    <p className="text-xs text-gray-400">{j.task_type} · {formatDate(j.date)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gray-700">{formatCurrency(j.value)}</span>
                    <Badge status={j.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Status chart */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Trabajos por estado</h2>
          <div className="space-y-4">
            {barData.map((b) => (
              <div key={b.label} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-20">{b.label}</span>
                <div className="flex-1 h-7 bg-gray-100 rounded-lg overflow-hidden">
                  <div
                    className={`h-full ${b.color} rounded-lg transition-all duration-700`}
                    style={{ width: `${Math.round((b.value / maxBar) * 100)}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-gray-700 w-5 text-right">{b.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { l: 'Propiedades', v: properties.length },
                { l: 'Trabajadores', v: workers.length },
                { l: 'Total trabajos', v: total },
              ].map((s) => (
                <div key={s.l}>
                  <p className="text-xl font-bold text-gray-900">{s.v}</p>
                  <p className="text-xs text-gray-400">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
