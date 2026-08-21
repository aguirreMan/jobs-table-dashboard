export interface ApplicationProps {
  id: number,
  company: string,
  role: string,
  location: string,
  applied_date: string,
  difficulty: 'fair-game' | 'reach' | 'moonshot'
  status?: 'active' | 'contacted' | 'rejected'
  application_type: 'tailored' | 'quick-apply'
  source: string,
  notes?: string,
}
