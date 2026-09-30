export interface ApplicationProps {
  company: string,
  role: string,
  location: string,
  applied_date: string,
  difficulty: 'fair-game' | 'reach' | 'moonshot'
  status?: SettableStatus
  application_type: 'tailored-fully' | 'quick-apply' | 'tailored-resume'
  source: string,
  notes?: string,
}

export type ApplicationStatus = 'active' | 'contacted' | 'rejected' | 'ghosted'


export type SettableStatus = Exclude<ApplicationStatus, 'ghosted'>

export type UpdateApplicationFieldsProps = Partial<ApplicationProps>

export type EditableField = keyof UpdateApplicationFieldsProps
