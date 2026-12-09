import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ApplicationProps } from '@/types'
import { API_URL } from '@/lib/api'

type ApplicationFormData = Omit<ApplicationProps, 'id' | 'notes' | 'status' | 'effective_status' | 'created_at'> & { notes: string }

interface ApplicationFormProps {
  application?: ApplicationProps
  onCreated?: (application: ApplicationProps) => void
  onUpdated?: (application: ApplicationProps) => void
}

const initialFormData: ApplicationFormData = {
  company: '',
  role: '',
  location: '',
  applied_date: '',
  difficulty: 'fair-game',
  application_type: 'tailored-fully',
  source: '',
  notes: '',
}

export default function ApplicationForm({ application, onCreated, onUpdated }: ApplicationFormProps) {
  const [formData, setFormData] = useState<ApplicationFormData>(application
    ? {
      company: application.company,
      role: application.role,
      location: application.location,
      applied_date: application.applied_date.slice(0, 10),
      difficulty: application.difficulty,
      application_type: application.application_type,
      source: application.source,
      notes: application.notes ?? '',
    }
    : initialFormData)

  const todaysDate = new Date().toLocaleDateString('en-CA')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = application !== undefined
  const method = isEditing ? 'PATCH' : 'POST'

  const url = isEditing
    ? `${API_URL}/applications/${application.id}`
    : `${API_URL}/applications`

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  // PATCH only the fields the user changed, so untouched fields are never re-validated
  function getChangedFields(original: ApplicationProps): Partial<ApplicationFormData> {
    const changes: Partial<ApplicationFormData> = {}

    if (formData.company !== original.company) changes.company = formData.company
    if (formData.role !== original.role) changes.role = formData.role
    if (formData.location !== original.location) changes.location = formData.location
    if (formData.applied_date !== original.applied_date.slice(0, 10)) changes.applied_date = formData.applied_date
    if (formData.difficulty !== original.difficulty) changes.difficulty = formData.difficulty
    if (formData.application_type !== original.application_type) changes.application_type = formData.application_type
    if (formData.source !== original.source) changes.source = formData.source
    // '' is sent on purpose so notes can be cleared
    if (formData.notes !== (original.notes ?? '')) changes.notes = formData.notes.trim()

    return changes
  }

  async function submitForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (formData.applied_date > todaysDate) {
      setError('Applied date cannot be in the future')
      return
    }

    const body = isEditing
      ? getChangedFields(application)
      : { ...formData, notes: formData.notes.trim() || undefined }

    if (isEditing && Object.keys(body).length === 0) {
      onUpdated?.(application)
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.message ?? data?.error ?? `Failed to ${isEditing ? 'update' : 'add'} application`)
      }

      const savedApplication: ApplicationProps = await response.json()

      if (isEditing) {
        onUpdated?.(savedApplication)
      } else {
        onCreated?.(savedApplication)
        setFormData(initialFormData)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${isEditing ? 'update' : 'add'} application`)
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
          value={formData.location}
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
          max={todaysDate}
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
            <SelectItem value="reach">Reach</SelectItem>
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
        {submitting
          ? isEditing
            ? 'Updating application...'
            : 'Adding application...'
          : isEditing
            ? 'Update application'
            : 'Add application'}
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
