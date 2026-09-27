import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ApplicationProps } from '@/types'

type FormData = Omit<ApplicationProps, 'id' | 'notes' | 'status' | 'effective_status' | 'created_at'> & { notes: string }

type ApplicationFormProps = {
  onCreated?: (application: ApplicationProps) => void
}

const initialFormData: FormData = {
  company: '',
  role: '',
  location: '',
  applied_date: '',
  difficulty: 'fair-game',
  application_type: 'tailored fully',
  source: '',
  notes: '',
}

export default function ApplicationForm({ onCreated }: ApplicationFormProps) {
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  async function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch('http://localhost:3000/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          notes: formData.notes.trim() || undefined,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error ?? 'Failed to add application')
      }

      const createdApplication: ApplicationProps = await response.json()
      onCreated?.(createdApplication)
      setFormData(initialFormData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add application')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={submitForm}
      className="flex w-full flex-col gap-4 pt-4"
    >
      <FormField label="Company" htmlFor="company">
        <Input
          id="company"
          name="company"
          value={formData.company}
          onChange={handleInputChange}
          placeholder="Company"
          required
        />
      </FormField>

      <FormField label="Job title" htmlFor="role">
        <Input
          id="role"
          name="role"
          value={formData.role}
          onChange={handleInputChange}
          placeholder="Frontend Developer"
          required
        />
      </FormField>

      <FormField label="Location" htmlFor="location">
        <Input
          id="location"
          name="location"
          value={formData.location ?? ''}
          onChange={handleInputChange}
          placeholder="San Francisco CA or Remote"
          required
        />
      </FormField>

      <FormField label="Applied date" htmlFor="applied_date">
        <Input
          id="applied_date"
          type="date"
          name="applied_date"
          value={formData.applied_date}
          onChange={handleInputChange}
          required
        />
      </FormField>

      <FormField label="Difficulty" htmlFor="difficulty">
        <Select
          name="difficulty"
          value={formData.difficulty}
          onValueChange={(value) => value && setFormData((current) => ({ ...current, difficulty: value }))}
        >
          <SelectTrigger id="difficulty" className="w-full">
            <SelectValue placeholder="Select difficulty" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="fair-game">Fair Game</SelectItem>
            <SelectItem value="reach">reach</SelectItem>
            <SelectItem value="moonshot">Moonshot</SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="Application type" htmlFor="application_type">
        <Select
          name="application_type"
          value={formData.application_type}
          onValueChange={(value) => value && setFormData((current) => ({ ...current, application_type: value }))}
        >
          <SelectTrigger id="application_type" className="w-full">
            <SelectValue placeholder="Select application type" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="tailored-fully">Tailored fully</SelectItem>
            <SelectItem value="quick-apply">Quick Apply</SelectItem>
            <SelectItem value="tailored-resume">Tailored Resume</SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="Source" htmlFor="source">
        <Input
          id="source"
          name="source"
          value={formData.source}
          onChange={handleInputChange}
          placeholder="LinkedIn, referral, company website..."
          required
        />
      </FormField>

      <FormField label="Notes (optional)" htmlFor="notes">
        <Textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleInputChange}
          placeholder="Recruiter name, interview details, notes about the job"
        />
      </FormField>

      {error && (
        <p className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={submitting}>
        {submitting ? 'Adding application...' : 'Add Application'}
      </Button>
    </form>
  )
}

function FormField({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}
