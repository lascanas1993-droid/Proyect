export type Status = 'inicio' | 'proceso' | 'terminado'

export interface Property {
  id: string
  name: string
  address: string
  created_at?: string
}

export interface Worker {
  id: string
  name: string
  phone: string
  created_at?: string
}

export interface Job {
  id: string
  property_id: string
  apt_number: string
  rooms: number | null
  date: string
  task_type: string
  value: number
  status: Status
  created_at?: string
  // joined
  property?: Property
}

export interface Assignment {
  id: string
  worker_id: string
  created_at?: string
  worker?: Worker
  jobs?: Job[]
}

export interface AssignmentJob {
  assignment_id: string
  job_id: string
}

// Form types
export type PropertyForm = Omit<Property, 'id' | 'created_at'>
export type WorkerForm = Omit<Worker, 'id' | 'created_at'>
export type JobForm = Omit<Job, 'id' | 'created_at' | 'property'>
