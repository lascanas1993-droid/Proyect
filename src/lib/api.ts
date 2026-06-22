import { supabase } from './supabase'
import type { Property, Worker, Job, Assignment, PropertyForm, WorkerForm, JobForm } from '@/types'

// ── PROPERTIES ───────────────────────────────────────────────
export const propertiesApi = {
  async getAll(): Promise<Property[]> {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(form: PropertyForm): Promise<Property> {
    const { data, error } = await supabase
      .from('properties')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<PropertyForm>): Promise<Property> {
    const { data, error } = await supabase
      .from('properties')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) throw error
  },
}

// ── WORKERS ──────────────────────────────────────────────────
export const workersApi = {
  async getAll(): Promise<Worker[]> {
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async create(form: WorkerForm): Promise<Worker> {
    const { data, error } = await supabase
      .from('workers')
      .insert(form)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<WorkerForm>): Promise<Worker> {
    const { data, error } = await supabase
      .from('workers')
      .update(form)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('workers').delete().eq('id', id)
    if (error) throw error
  },
}

// ── JOBS ─────────────────────────────────────────────────────
export const jobsApi = {
  async getAll(): Promise<Job[]> {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, property:properties(*)')
      .order('date', { ascending: false })
    if (error) throw error
    return data
  },

  async getByDate(date: string): Promise<Job[]> {
    const { data, error } = await supabase
      .from('jobs')
      .select('*, property:properties(*)')
      .eq('date', date)
    if (error) throw error
    return data
  },

  async getByMonth(year: number, month: number): Promise<Job[]> {
    const from = `${year}-${String(month).padStart(2, '0')}-01`
    const to = `${year}-${String(month).padStart(2, '0')}-31`
    const { data, error } = await supabase
      .from('jobs')
      .select('*, property:properties(*)')
      .gte('date', from)
      .lte('date', to)
    if (error) throw error
    return data
  },

  async create(form: JobForm): Promise<Job> {
    const { data, error } = await supabase
      .from('jobs')
      .insert(form)
      .select('*, property:properties(*)')
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, form: Partial<JobForm>): Promise<Job> {
    const { data, error } = await supabase
      .from('jobs')
      .update(form)
      .eq('id', id)
      .select('*, property:properties(*)')
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('jobs').delete().eq('id', id)
    if (error) throw error
  },

  async cycleStatus(id: string, current: string): Promise<Job> {
    const states = ['inicio', 'proceso', 'terminado']
    const next = states[(states.indexOf(current) + 1) % 3]
    return jobsApi.update(id, { status: next as Job['status'] })
  },
}

// ── ASSIGNMENTS ──────────────────────────────────────────────
export const assignmentsApi = {
  async getAllWithJobs(): Promise<Assignment[]> {
    const { data: assignments, error } = await supabase
      .from('assignments')
      .select(`
        *,
        worker:workers(*),
        assignment_jobs(
          job:jobs(*, property:properties(*))
        )
      `)
      .order('created_at', { ascending: false })
    if (error) throw error

    return assignments.map((a: any) => ({
      ...a,
      jobs: a.assignment_jobs?.map((aj: any) => aj.job).filter(Boolean) ?? [],
    }))
  },

  async upsertForWorker(workerId: string, jobIds: string[]): Promise<void> {
    // Delete existing assignments for this worker
    const { data: existing } = await supabase
      .from('assignments')
      .select('id')
      .eq('worker_id', workerId)

    if (existing?.length) {
      const ids = existing.map((a: any) => a.id)
      await supabase.from('assignment_jobs').delete().in('assignment_id', ids)
      await supabase.from('assignments').delete().eq('worker_id', workerId)
    }

    if (!jobIds.length) return

    // Create new assignment
    const { data: assignment, error } = await supabase
      .from('assignments')
      .insert({ worker_id: workerId })
      .select()
      .single()
    if (error) throw error

    // Link jobs
    const pivots = jobIds.map((job_id) => ({
      assignment_id: assignment.id,
      job_id,
    }))
    const { error: pivotError } = await supabase
      .from('assignment_jobs')
      .insert(pivots)
    if (pivotError) throw pivotError
  },

  async getJobsByWorker(workerId: string): Promise<Job[]> {
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        assignment_jobs(
          job:jobs(*, property:properties(*))
        )
      `)
      .eq('worker_id', workerId)
    if (error) throw error

    return (data ?? [])
      .flatMap((a: any) => a.assignment_jobs?.map((aj: any) => aj.job) ?? [])
      .filter(Boolean)
  },

  // For reports: jobs assigned to a worker within a date range
  async getReport(workerId: string | null, from: string, to: string) {
    let query = supabase
      .from('jobs')
      .select('*, property:properties(*)')
      .gte('date', from)
      .lte('date', to)

    if (workerId) {
      // Get job IDs for this worker
      const { data: asgn } = await supabase
        .from('assignments')
        .select('assignment_jobs(job_id)')
        .eq('worker_id', workerId)

      const jobIds = (asgn ?? [])
        .flatMap((a: any) => a.assignment_jobs?.map((aj: any) => aj.job_id) ?? [])

      if (!jobIds.length) return []
      query = query.in('id', jobIds)
    }

    const { data, error } = await query.order('date', { ascending: false })
    if (error) throw error
    return data
  },
}
