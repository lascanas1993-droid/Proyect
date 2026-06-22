'use client'
import { useEffect, useState } from 'react'
import { BarChart2, Search } from 'lucide-react'
import { assignmentsApi, workersApi } from '@/lib/api'
import { Badge, PageHeader } from '@/components/ui'
import { formatCurrency, formatDate, initials } from '@/lib/utils'
import type { Job, Worker } from '@/types'

const colors = ['bg-indigo-100 text-indigo-700','bg-teal-100 text-teal-700','bg-pink-100 text-pink-700','bg-amber-100 text-amber-700']

export default function ReportsPage() {
  const [workers, setWorkers] = useState<Worker[]>([])
  const [selWorker, setSelWorker] = useState('')
  const [from, setFrom] = useState(() => {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`
  })
  const [to, setTo] = useState(() => new Date().toISOString().split('T')[0])
  const [results, setResults] = useState<{ worker: Worker | null; jobs: Job[] }[]>([])
  const [ran, setRan] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => { workersApi.getAll().then(setWorkers) }, [])

  const run = async () => {
    setLoading(true); setRan(true)
    try {
      if (selWorker) {
        const jobs = await assignmentsApi.getReport(selWorker, from, to)
        const w = workers.find((x) => x.id === selWorker) ?? null
        setResults([{ worker: w, jobs }])
      } else {
        // Group by each worker
        const res: { worker: Worker | null; jobs: Job[] }[] = []
        for (const w of workers) {
          const jobs = await assignmentsApi.getReport(w.id, from, to)
          if (jobs.length) res.push({ worker: w, jobs })
        }
        setResults(res)
      }
    } finally { setLoading(false) }
  }

  return (
    <div>
      <PageHeader title="Reportes" subtitle="Trabajos realizados por trabajador en un periodo" />

      <div className="card p-5 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="label">Trabajador</label>
            <select className="input" value={selWorker} onChange={(e) => setSelWorker(e.target.value)}>
              <option value="">Todos los trabajadores</option>
              {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Fecha desde</label>
            <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="label">Fecha hasta</label>
            <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary" onClick={run} disabled={loading}>
          <Search className="w-4 h-4" /> {loading ? 'Generando...' : 'Generar reporte'}
        </button>
      </div>

      {ran && !loading && results.length === 0 && (
        <div className="text-center py-12 text-gray-400 text-sm">Sin resultados para los filtros seleccionados</div>
      )}

      {results.map(({ worker, jobs }, i) => {
        const totalVal = jobs.reduce((a, j) => a + (j.value || 0), 0)
        const done = jobs.filter((j) => j.status === 'terminado').length
        const pending = jobs.length - done

        return (
          <div key={worker?.id ?? i} className="card mb-4 overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${colors[i % colors.length]}`}>
                {initials(worker?.name ?? '?')}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{worker?.name ?? 'Sin asignar'}</p>
                {worker?.phone && <p className="text-xs text-gray-400">{worker.phone}</p>}
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-700">{jobs.length}</p>
                <p className="text-xs text-gray-400">trabajos</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-0 border-b border-gray-200">
              {[
                { l: 'Terminados', v: done, c: 'text-green-600' },
                { l: 'Pendientes', v: pending, c: 'text-amber-600' },
                { l: 'Valor total', v: formatCurrency(totalVal), c: 'text-indigo-600' },
              ].map((s) => (
                <div key={s.l} className="py-4 text-center border-r border-gray-200 last:border-0">
                  <p className={`text-xl font-bold ${s.c}`}>{s.v}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{s.l}</p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr>
                  <th className="th">Propiedad</th>
                  <th className="th">Apt</th>
                  <th className="th">Cuartos</th>
                  <th className="th">Fecha</th>
                  <th className="th">Tarea</th>
                  <th className="th">Valor</th>
                  <th className="th">Estado</th>
                </tr></thead>
                <tbody>
                  {jobs.map((j) => (
                    <tr key={j.id}>
                      <td className="td font-medium">{j.property?.name ?? '—'}</td>
                      <td className="td">Apt {j.apt_number}</td>
                      <td className="td text-gray-500">{j.rooms ?? '—'}</td>
                      <td className="td whitespace-nowrap text-gray-500">{formatDate(j.date)}</td>
                      <td className="td max-w-[180px] truncate">{j.task_type}</td>
                      <td className="td font-semibold text-gray-900">{formatCurrency(j.value)}</td>
                      <td className="td"><Badge status={j.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}
