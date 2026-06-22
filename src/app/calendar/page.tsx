'use client'
import { useEffect, useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Plus, Pencil } from 'lucide-react'
import toast from 'react-hot-toast'
import { jobsApi, propertiesApi } from '@/lib/api'
import { Modal, Badge, FormGroup } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { Job, JobForm, Property, Status } from '@/types'

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']

export default function CalendarPage() {
  const today = new Date()
  const [curDate, setCurDate] = useState(today)
  const [jobs, setJobs] = useState<Job[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Job | null>(null)
  const [form, setForm] = useState<JobForm>({
    property_id: '', apt_number: '', rooms: null,
    date: '', task_type: '', value: 0, status: 'inicio',
  })
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    const y = curDate.getFullYear()
    const m = curDate.getMonth() + 1
    Promise.all([jobsApi.getByMonth(y, m), propertiesApi.getAll()])
      .then(([j, p]) => { setJobs(j); setProperties(p) })
  }, [curDate])

  useEffect(() => { load() }, [load])

  const openNew = (date: string) => {
    setEditing(null)
    setForm({ property_id: '', apt_number: '', rooms: null, date, task_type: '', value: 0, status: 'inicio' })
    setModal(true)
  }

  const openEdit = (j: Job) => {
    setEditing(j)
    setForm({ property_id: j.property_id, apt_number: j.apt_number, rooms: j.rooms, date: j.date, task_type: j.task_type, value: j.value, status: j.status })
    setModal(true)
  }

  const save = async () => {
    if (!form.property_id || !form.apt_number || !form.task_type) { toast.error('Completa los campos requeridos'); return }
    setSaving(true)
    try {
      if (editing) { await jobsApi.update(editing.id, form); toast.success('Trabajo actualizado') }
      else { await jobsApi.create(form); toast.success('Trabajo creado') }
      setModal(false); load()
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  const y = curDate.getFullYear()
  const m = curDate.getMonth()
  const firstDay = new Date(y, m, 1).getDay()
  const daysInMonth = new Date(y, m + 1, 0).getDate()

  const jobsByDate: Record<string, Job[]> = {}
  jobs.forEach((j) => {
    if (!jobsByDate[j.date]) jobsByDate[j.date] = []
    jobsByDate[j.date].push(j)
  })

  const statusDot: Record<string, string> = {
    inicio: 'bg-gray-400',
    proceso: 'bg-amber-400',
    terminado: 'bg-green-400',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Calendario</h1>
          <p className="text-sm text-gray-500 mt-0.5">Clic en un día para agregar · clic en un trabajo para editar</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-outline btn-sm" onClick={() => setCurDate(new Date(y, m - 1, 1))}><ChevronLeft className="w-4 h-4" /></button>
          <span className="font-semibold text-gray-900 min-w-[140px] text-center">{MONTHS[m]} {y}</span>
          <button className="btn btn-outline btn-sm" onClick={() => setCurDate(new Date(y, m + 1, 1))}><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="card overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-gray-200">
          {DAYS.map((d) => (
            <div key={d} className="py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7">
          {/* Empty cells before month start */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`e-${i}`} className="min-h-[88px] bg-gray-50 border-b border-r border-gray-100" />
          ))}

          {/* Day cells */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1
            const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayJobs = jobsByDate[dateStr] ?? []
            const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === day
            const col = (firstDay + i) % 7
            const isLastCol = col === 6

            return (
              <div
                key={day}
                className={cn(
                  'min-h-[88px] border-b border-gray-100 p-1.5 cursor-pointer group transition-colors hover:bg-indigo-50/30',
                  !isLastCol && 'border-r',
                  isToday && 'bg-indigo-50/50'
                )}
                onClick={() => openNew(dateStr)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={cn(
                    'text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full',
                    isToday ? 'bg-indigo-600 text-white' : 'text-gray-400'
                  )}>
                    {day}
                  </span>
                  <Plus className="w-3 h-3 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="space-y-0.5">
                  {dayJobs.slice(0, 3).map((j) => (
                    <button
                      key={j.id}
                      onClick={(e) => { e.stopPropagation(); openEdit(j) }}
                      className={cn(
                        'w-full text-left px-1.5 py-0.5 rounded text-[10px] font-medium truncate flex items-center gap-1 hover:opacity-80 transition-opacity',
                        j.status === 'inicio' && 'bg-gray-100 text-gray-600',
                        j.status === 'proceso' && 'bg-amber-100 text-amber-700',
                        j.status === 'terminado' && 'bg-green-100 text-green-700',
                      )}
                    >
                      <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', statusDot[j.status])} />
                      <span className="truncate">{j.property?.name ?? '—'}</span>
                    </button>
                  ))}
                  {dayJobs.length > 3 && (
                    <p className="text-[10px] text-gray-400 px-1">+{dayJobs.length - 3} más</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-3 flex-wrap">
        {[['inicio','bg-gray-400','Inicio'],['proceso','bg-amber-400','En proceso'],['terminado','bg-green-400','Terminado']].map(([,c,l]) => (
          <span key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className={`w-2 h-2 rounded-full ${c}`} />{l}
          </span>
        ))}
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? `Editar trabajo · ${editing.date}` : `Nuevo trabajo · ${form.date}`}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <FormGroup label="Propiedad" required>
              <select className="input" value={form.property_id} onChange={(e) => setForm({ ...form, property_id: e.target.value })}>
                <option value="">Selecciona...</option>
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </FormGroup>
          </div>
          <FormGroup label="Apartamento" required>
            <input className="input" value={form.apt_number} onChange={(e) => setForm({ ...form, apt_number: e.target.value })} placeholder="Ej: 301" />
          </FormGroup>
          <FormGroup label="Cuartos">
            <input type="number" className="input" value={form.rooms ?? ''} onChange={(e) => setForm({ ...form, rooms: e.target.value ? parseInt(e.target.value) : null })} min={1} />
          </FormGroup>
          <div className="col-span-2">
            <FormGroup label="Tarea" required>
              <input className="input" value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })} placeholder="Ej: Limpieza, pintura..." />
            </FormGroup>
          </div>
          <FormGroup label="Valor ($)">
            <input type="number" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })} min={0} />
          </FormGroup>
          <FormGroup label="Estado">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
              <option value="inicio">Inicio</option>
              <option value="proceso">En proceso</option>
              <option value="terminado">Terminado</option>
            </select>
          </FormGroup>
        </div>
      </Modal>
    </div>
  )
}
