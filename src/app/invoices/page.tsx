'use client'
import { useEffect, useState } from 'react'
import { Printer } from 'lucide-react'
import { jobsApi } from '@/lib/api'
import { Badge, PageHeader } from '@/components/ui'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Job } from '@/types'

export default function InvoicesPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [selId, setSelId] = useState('')

  useEffect(() => { jobsApi.getAll().then(setJobs) }, [])

  const job = jobs.find((j) => j.id === selId) ?? null
  const invNum = job ? `INV-${job.id.slice(-6).toUpperCase()}` : ''

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Genera una factura por trabajo realizado" />

      <div className="card p-5 mb-6 max-w-md">
        <label className="label">Selecciona el trabajo</label>
        <select className="input" value={selId} onChange={(e) => setSelId(e.target.value)}>
          <option value="">Selecciona un trabajo...</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.property?.name} · Apt {j.apt_number} · {j.date}
            </option>
          ))}
        </select>
      </div>

      {job && (
        <>
          <div id="invoice-print" className="card p-8 max-w-xl mx-auto print:shadow-none print:border-0">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 bg-indigo-600 rounded-lg" />
                  <span className="text-lg font-bold text-gray-900">WorkManager</span>
                </div>
                <p className="text-xs text-gray-400">Gestión de propiedades</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">INVOICE</p>
                <p className="text-sm text-gray-500 mt-0.5">{invNum}</p>
                <p className="text-xs text-gray-400">Emitido: {new Date().toLocaleDateString('es-CO')}</p>
              </div>
            </div>

            {/* Property info */}
            <div className="bg-gray-50 rounded-xl p-5 mb-6">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Detalles de la propiedad</p>
              <p className="text-lg font-bold text-gray-900">{job.property?.name}</p>
              <p className="text-sm text-gray-500">{job.property?.address}</p>
              <div className="flex gap-6 mt-3">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Apartamento</p>
                  <p className="text-base font-bold text-gray-900">Apt {job.apt_number}</p>
                </div>
                {job.rooms && (
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide">Cuartos</p>
                    <p className="text-base font-bold text-gray-900">{job.rooms}</p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide">Fecha del trabajo</p>
                  <p className="text-base font-bold text-gray-900">{formatDate(job.date)}</p>
                </div>
              </div>
            </div>

            {/* Line items */}
            <table className="w-full mb-6">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wide pb-2">Tarea realizada</th>
                  <th className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wide pb-2">Monto</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="py-4">
                    <p className="text-sm font-medium text-gray-900">{job.task_type}</p>
                    <div className="mt-1"><Badge status={job.status} /></div>
                  </td>
                  <td className="py-4 text-right">
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(job.value)}</p>
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Total */}
            <div className="flex justify-end">
              <div className="w-56">
                <div className="flex justify-between py-2 text-sm text-gray-500 border-b border-gray-100">
                  <span>Subtotal</span><span>{formatCurrency(job.value)}</span>
                </div>
                <div className="flex justify-between py-3 text-base font-bold text-gray-900">
                  <span>Total</span><span className="text-indigo-700">{formatCurrency(job.value)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-gray-100 text-center text-xs text-gray-400">
              WorkManager · Gestión de propiedades
            </div>
          </div>

          <div className="flex justify-center mt-4 print:hidden">
            <button className="btn btn-primary" onClick={() => window.print()}>
              <Printer className="w-4 h-4" /> Imprimir invoice
            </button>
          </div>

          <style>{`
            @media print {
              body > * { display: none !important; }
              #invoice-print { display: block !important; position: fixed; top: 0; left: 0; width: 100%; }
            }
          `}</style>
        </>
      )}
    </div>
  )
}
