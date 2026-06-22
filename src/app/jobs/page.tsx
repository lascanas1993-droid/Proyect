'use client'
import { useEffect, useState } from 'react'
import { Plus, Briefcase, Pencil, Trash2, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { jobsApi, propertiesApi } from '@/lib/api'
import { Modal, Badge, EmptyState, PageHeader, FormGroup } from '@/components/ui'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Job, JobForm, Property, Status } from '@/types'

const EMPTY: JobForm = {
  property_id: '', apt_number: '', rooms: null,
  date: new Date().toISOString().split('T')[0],
  task_type: '', value: 0, status: 'inicio',
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Job | null>(null)
  const [form, setForm] = useState<JobForm>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([jobsApi.getAll(), propertiesApi.getAll()])
      .then(([j, p]) => { setJobs(j); setProperties(p) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const open = (j?: Job) => {
    setEditing(j ?? null)
    setForm(j ? {
      property_id: j.property_id, apt_number: j.apt_number,
      rooms: j.rooms, date: j.date, task_type: j.task_type,
      value: j.value, status: j.status,
    } : EMPTY)
    setModal(true)
  }

  const save = async () => {
    if (!form.property_id || !form.apt_number || !form.date || !form.task_type) {
      toast.error('Completa los campos requeridos'); return
    }
    setSaving(true)
    try {
      if (editing) { await jobsApi.update(editing.id, form); toast.success('Trabajo actualizado') }
      else { await jobsApi.create(form); toast.success('Trabajo creado') }
      setModal(false); load()
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  const cycle = async (j: Job) => {
    try { await jobsApi.cycleStatus(j.id, j.status); load() }
    catch { toast.error('Error al actualizar estado') }
  }

  const del = async (id: string) => {
    if (!confirm('¿Eliminar este trabajo?')) return
    try { await jobsApi.delete(id); toast.success('Eliminado'); load() }
    catch { toast.error('No se pudo eliminar') }
  }

  const filtered = jobs.filter((j) => {
    const q = search.toLowerCase()
    const matchQ = !q || j.property?.name.toLowerCase().includes(q) ||
      j.apt_number.toLowerCase().includes(q) || j.task_type.toLowerCase().includes(q)
    return matchQ && (!statusFilter || j.status === statusFilter)
  })

  return (
    <div>
      <PageHeader
        title="Trabajos"
        subtitle="Registro de tareas por propiedad"
        action={<button className="btn btn-primary" onClick={() => open()}><Plus className="w-4 h-4" /> Nuevo</button>}
      />

      <div className="flex gap-3 mb-4 flex-wrap">
        <input className="input max-w-xs" placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="inicio">Inicio</option>
          <option value="proceso">En proceso</option>
          <option value="terminado">Terminado</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Cargando...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="w-7 h-7" />}
          title={search || statusFilter ? 'Sin resultados' : 'Crea el primer trabajo'}
          action={!search && !statusFilter ? <button className="btn btn-primary btn-sm" onClick={() => open()}><Plus className="w-3 h-3" /> Nuevo trabajo</button> : undefined}
        />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead><tr>
              <th className="th">Propiedad</th>
              <th className="th">Apt</th>
              <th className="th">Cuartos</th>
              <th className="th">Fecha</th>
              <th className="th">Tarea</th>
              <th className="th">Valor</th>
              <th className="th">Estado</th>
              <th className="th"></th>
            </tr></thead>
            <tbody>
              {filtered.map((j) => (
                <tr key={j.id}>
                  <td className="td font-medium text-gray-900">{j.property?.name ?? '—'}</td>
                  <td className="td"><span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md text-xs font-medium">Apt {j.apt_number}</span></td>
                  <td className="td text-gray-500">{j.rooms ?? '—'}</td>
                  <td className="td text-gray-500 whitespace-nowrap">{formatDate(j.date)}</td>
                  <td className="td text-gray-700 max-w-[180px] truncate">{j.task_type}</td>
                  <td className="td font-semibold text-gray-900">{formatCurrency(j.value)}</td>
                  <td className="td"><Badge status={j.status} /></td>
                  <td className="td">
                    <div className="flex gap-1.5 justify-end">
                      <button className="btn btn-outline btn-sm" onClick={() => open(j)} title="Editar"><Pencil className="w-3 h-3" /></button>
                      <button className="btn btn-success btn-sm" onClick={() => cycle(j)} title="Cambiar estado"><RefreshCw className="w-3 h-3" /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(j.id)}><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? 'Editar trabajo' : 'Nuevo trabajo'}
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
                {properties.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.address}</option>)}
              </select>
            </FormGroup>
          </div>
          <FormGroup label="Apartamento" required>
            <input className="input" value={form.apt_number} onChange={(e) => setForm({ ...form, apt_number: e.target.value })} placeholder="Ej: 301" />
          </FormGroup>
          <FormGroup label="Cuartos">
            <input type="number" className="input" value={form.rooms ?? ''} onChange={(e) => setForm({ ...form, rooms: e.target.value ? parseInt(e.target.value) : null })} placeholder="Ej: 3" min={1} />
          </FormGroup>
          <FormGroup label="Fecha" required>
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </FormGroup>
          <FormGroup label="Estado">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
              <option value="inicio">Inicio</option>
              <option value="proceso">En proceso</option>
              <option value="terminado">Terminado</option>
            </select>
          </FormGroup>
          <div className="col-span-2">
            <FormGroup label="Tipo de tarea" required>
              <input className="input" value={form.task_type} onChange={(e) => setForm({ ...form, task_type: e.target.value })} placeholder="Ej: Limpieza general, pintura, reparación..." />
            </FormGroup>
          </div>
          <div className="col-span-2">
            <FormGroup label="Valor ($)">
              <input type="number" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })} placeholder="0" min={0} step={1000} />
            </FormGroup>
          </div>
        </div>
      </Modal>
    </div>
  )
}
