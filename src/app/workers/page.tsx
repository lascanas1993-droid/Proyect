'use client'
import { useEffect, useState } from 'react'
import { Plus, Users, Pencil, Trash2, Phone } from 'lucide-react'
import toast from 'react-hot-toast'
import { workersApi } from '@/lib/api'
import { Modal, EmptyState, PageHeader, FormGroup } from '@/components/ui'
import { initials } from '@/lib/utils'
import type { Worker, WorkerForm } from '@/types'

const EMPTY: WorkerForm = { name: '', phone: '' }

export default function WorkersPage() {
  const [items, setItems] = useState<Worker[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Worker | null>(null)
  const [form, setForm] = useState<WorkerForm>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    workersApi.getAll().then(setItems).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const open = (w?: Worker) => {
    setEditing(w ?? null)
    setForm(w ? { name: w.name, phone: w.phone } : EMPTY)
    setModal(true)
  }

  const save = async () => {
    if (!form.name || !form.phone) { toast.error('Completa todos los campos'); return }
    setSaving(true)
    try {
      if (editing) { await workersApi.update(editing.id, form); toast.success('Trabajador actualizado') }
      else { await workersApi.create(form); toast.success('Trabajador creado') }
      setModal(false); load()
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  const del = async (id: string) => {
    if (!confirm('¿Eliminar este trabajador?')) return
    try { await workersApi.delete(id); toast.success('Eliminado'); load() }
    catch { toast.error('No se pudo eliminar') }
  }

  const filtered = items.filter(
    (w) => w.name.toLowerCase().includes(search.toLowerCase()) || w.phone.includes(search)
  )

  const colors = ['bg-indigo-100 text-indigo-700', 'bg-teal-100 text-teal-700', 'bg-pink-100 text-pink-700', 'bg-amber-100 text-amber-700']

  return (
    <div>
      <PageHeader
        title="Trabajadores"
        subtitle="Equipo de trabajo"
        action={<button className="btn btn-primary" onClick={() => open()}><Plus className="w-4 h-4" /> Nuevo</button>}
      />

      <input className="input mb-4 max-w-sm" placeholder="Buscar trabajador..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Cargando...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-7 h-7" />}
          title={search ? 'Sin resultados' : 'Agrega el primer trabajador'}
          action={!search ? <button className="btn btn-primary btn-sm" onClick={() => open()}><Plus className="w-3 h-3" /> Nuevo trabajador</button> : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((w, i) => (
            <div key={w.id} className="card p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${colors[i % colors.length]}`}>
                  {initials(w.name)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{w.name}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {w.phone}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-gray-100">
                <button className="btn btn-outline btn-sm flex-1" onClick={() => open(w)}><Pencil className="w-3 h-3" /> Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => del(w.id)}><Trash2 className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title={editing ? 'Editar trabajador' : 'Nuevo trabajador'}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Nombre completo" required>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre del trabajador" />
          </FormGroup>
          <FormGroup label="Teléfono" required>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+57 300 000 0000" />
          </FormGroup>
        </div>
      </Modal>
    </div>
  )
}
