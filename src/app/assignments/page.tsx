'use client'
import { useEffect, useState } from 'react'
import { Plus, ListChecks, X, Phone, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { assignmentsApi, workersApi, jobsApi } from '@/lib/api'
import { Modal, Badge, EmptyState, PageHeader, FormGroup } from '@/components/ui'
import { initials, formatCurrency, formatDate } from '@/lib/utils'
import type { Assignment, Worker, Job } from '@/types'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [workers, setWorkers] = useState<Worker[]>([])
  const [allJobs, setAllJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [selWorker, setSelWorker] = useState('')
  const [selJobs, setSelJobs] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([assignmentsApi.getAllWithJobs(), workersApi.getAll(), jobsApi.getAll()])
      .then(([a, w, j]) => { setAssignments(a); setWorkers(w); setAllJobs(j) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openModal = (workerId?: string) => {
    const wId = workerId ?? ''
    setSelWorker(wId)
    // Pre-load existing job IDs for this worker
    const existing = assignments.find((a) => a.worker_id === wId)
    setSelJobs(new Set((existing?.jobs ?? []).map((j) => j.id)))
    setModal(true)
  }

  const toggleJob = (id: string) => {
    setSelJobs((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const save = async () => {
    if (!selWorker) { toast.error('Selecciona un trabajador'); return }
    setSaving(true)
    try {
      await assignmentsApi.upsertForWorker(selWorker, [...selJobs])
      toast.success('Asignación guardada')
      setModal(false); load()
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  const unassign = async (workerId: string) => {
    if (!confirm('¿Quitar todas las asignaciones de este trabajador?')) return
    try {
      await assignmentsApi.upsertForWorker(workerId, [])
      toast.success('Asignaciones eliminadas'); load()
    } catch { toast.error('Error') }
  }

  const selectedWorker = workers.find((w) => w.id === selWorker)
  const selectedJobsList = allJobs.filter((j) => selJobs.has(j.id))

  const colors = ['bg-indigo-100 text-indigo-700', 'bg-teal-100 text-teal-700', 'bg-pink-100 text-pink-700', 'bg-amber-100 text-amber-700']

  return (
    <div>
      <PageHeader
        title="Asignaciones"
        subtitle="Trabajadores con sus trabajos asignados"
        action={<button className="btn btn-primary" onClick={() => openModal()}><Plus className="w-4 h-4" /> Nueva asignación</button>}
      />

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Cargando...</div>
      ) : workers.length === 0 ? (
        <EmptyState icon={<ListChecks className="w-7 h-7" />} title="Crea trabajadores primero para asignar trabajos" />
      ) : (
        <div className="space-y-4">
          {workers.map((w, i) => {
            const asgn = assignments.find((a) => a.worker_id === w.id)
            const jobs = asgn?.jobs ?? []
            return (
              <div key={w.id} className="card overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-200">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${colors[i % colors.length]}`}>
                    {initials(w.name)}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm">{w.name}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" />{w.phone}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{jobs.length} trabajo{jobs.length !== 1 ? 's' : ''}</span>
                    <button className="btn btn-primary btn-sm" onClick={() => openModal(w.id)}><Plus className="w-3 h-3" /> Asignar</button>
                    {jobs.length > 0 && (
                      <button className="btn btn-danger btn-sm" onClick={() => unassign(w.id)}><X className="w-3 h-3" /></button>
                    )}
                  </div>
                </div>
                {jobs.length === 0 ? (
                  <div className="px-5 py-6 text-center text-sm text-gray-400">Sin trabajos asignados</div>
                ) : (
                  <div>
                    {jobs.map((j) => (
                      <div key={j.id} className="flex items-center gap-4 px-5 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                        <Badge status={j.status} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{j.property?.name} · Apt {j.apt_number}</p>
                          <p className="text-xs text-gray-400">{formatDate(j.date)} · {j.task_type}</p>
                        </div>
                        <p className="text-sm font-semibold text-indigo-700">{formatCurrency(j.value)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Asignar trabajos"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar y notificar'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Trabajador" required>
            <select
              className="input"
              value={selWorker}
              onChange={(e) => {
                setSelWorker(e.target.value)
                const existing = assignments.find((a) => a.worker_id === e.target.value)
                setSelJobs(new Set((existing?.jobs ?? []).map((j) => j.id)))
              }}
            >
              <option value="">Selecciona...</option>
              {workers.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </FormGroup>

          <div>
            <label className="label">Trabajos a asignar</label>
            <div className="border border-gray-200 rounded-lg overflow-hidden max-h-64 overflow-y-auto">
              {allJobs.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-400">Sin trabajos. Crea trabajos primero.</div>
              ) : allJobs.map((j) => (
                <label
                  key={j.id}
                  className="flex items-center gap-3 px-4 py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selJobs.has(j.id)}
                    onChange={() => toggleJob(j.id)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{j.property?.name} · Apt {j.apt_number}</p>
                    <p className="text-xs text-gray-400">{formatDate(j.date)} · {j.task_type}</p>
                  </div>
                  <Badge status={j.status} />
                </label>
              ))}
            </div>
          </div>

          {/* Message preview */}
          {selectedWorker && selJobs.size > 0 && (
            <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <MessageSquare className="w-3.5 h-3.5 text-green-700" />
                <span className="text-xs font-semibold text-green-700">Vista previa del mensaje</span>
              </div>
              <pre className="text-xs text-green-800 whitespace-pre-wrap leading-relaxed font-sans">{
`📋 Hola ${selectedWorker.name},

Se te han asignado ${selJobs.size} trabajo${selJobs.size !== 1 ? 's' : ''}:

${selectedJobsList.map((j) => `  • ${j.property?.name ?? '—'} — Apt ${j.apt_number} (${j.date})`).join('\n')}

¡Gracias por tu trabajo!`
              }</pre>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
