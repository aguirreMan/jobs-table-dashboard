export interface ApplicationProps {
  id: number
  company: string
  role: string
  location: string
  applied_date: string
  difficulty: 'fair-game' | 'reach' | 'moonshot'
  status: SettableStatus
  effective_status: ApplicationStatus
  application_type: 'tailored-fully' | 'quick-apply' | 'tailored-resume'
  source: string
  notes: string | null
  created_at: string
}

export type SettableStatus = 'active' | 'contacted' | 'rejected'

export type ApplicationStatus = SettableStatus | 'ghosted'

export type CreateApplicationInput = Omit<
  ApplicationProps,
  | 'id'
  | 'created_at'
  | 'effective_status'
  | 'status'
  | 'notes'
  | 'location'
> & {
  notes?: string
  status?: SettableStatus
}


export interface UpdateStatusBody {
  status: SettableStatus
}
