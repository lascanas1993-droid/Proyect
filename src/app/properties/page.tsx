'use client'
import { useEffect, useState } from 'react'
import { Plus, Building2, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { propertiesApi } from '@/lib/api'
import { Modal, EmptyState, PageHeader, FormGroup } from '@/components/ui'
import type { Property, PropertyForm } from '@/types'

const EMPTY: PropertyForm = { name: '', address: '' }

export default function PropertiesPage() {
  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<Property | null>(null)
  const [form, setForm] = useState<PropertyForm>(EMPTY)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    propertiesApi.getAll().then(setItems).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const open = (p?: Property) => {
    setEditing(p ?? null)
    setForm(p ? { name: p.name, address: p.address } : EMPTY)
    setModal(true)
  }

  const save = async () => {
    if (!form.name || !form.address) { toast.error('Completa todos los campos'); return }
    setSaving(true)
    try {
      if (editing) {
        await propertiesApi.update(editing.id, form)
        toast.success('Propiedad actualizada')
      } else {
        await propertiesApi.create(form)
        toast.success('Propiedad creada')
      }
      setModal(false); load()
    } catch { toast.error('Error al guardar') }
    finally { setSaving(false) }
  }

  const del = async (id: string) => {
    if (!confirm('¿Eliminar esta propiedad?')) return
    try { await propertiesApi.delete(id); toast.success('Eliminada'); load() }
    catch { toast.error('No se pudo eliminar') }
  }

  const filtered = items.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) ||
           p.address.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <PageHeader
        title="Propiedades"
        subtitle="Nombre y dirección de cada propiedad"
        action={<button className="btn btn-primary" onClick={() => open()}><Plus className="w-4 h-4" /> Nueva</button>}
      />

      <input
        className="input mb-4 max-w-sm"
        placeholder="Buscar propiedad..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="text-center py-16 text-gray-400 text-sm">Cargando...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-7 h-7" />}
          title={search ? 'Sin resultados' : 'Crea tu primera propiedad'}
          action={!search ? <button className="btn btn-primary btn-sm" onClick={() => open()}><Plus className="w-3 h-3" /> Nueva propiedad</button> : undefined}
        />
      ) : (
        <div className="table-wrap">
          <table className="w-full">
            <thead><tr>
              <th className="th">Nombre</th>
              <th className="th">Dirección</th>
              <th className="th"></th>
            </tr></thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="td font-medium text-gray-900">{p.name}</td>
                  <td className="td text-gray-500">{p.address}</td>
                  <td className="td">
                    <div className="flex gap-2 justify-end">
                      <button className="btn btn-outline btn-sm" onClick={() => open(p)}><Pencil className="w-3 h-3" /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(p.id)}><Trash2 className="w-3 h-3" /></button>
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
        title={editing ? 'Editar propiedad' : 'Nueva propiedad'}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormGroup label="Nombre" required>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej: Edificio Los Pinos" />
          </FormGroup>
          <FormGroup label="Dirección" required>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Ej: Calle 45 #12-34, Bogotá" />
          </FormGroup>
        </div>
      </Modal>
    </div>
  )
}
