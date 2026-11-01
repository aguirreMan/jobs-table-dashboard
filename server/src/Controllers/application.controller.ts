import type { Request, Response } from 'express'
import type { ApplicationProps, SettableStatus, EditableField } from '@/types/types'
import { pool } from '@/db'


function isValidatingApplicationDate(date: unknown): date is string {
  if (typeof date !== 'string') {
    return false
  }
  const applicationDate = new Date(date)
  if (Number.isNaN(applicationDate.getTime())) {
    return false
  }
  return applicationDate <= new Date()
}

export async function createApplication(req: Request<unknown, unknown, unknown>, res: Response) {
  const body = req.body

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request body'
    })
  }
  const application = body as Record<string, unknown>
  const {
    company,
    role,
    location,
    applied_date,
    difficulty,
    status,
    application_type,
    source,
    notes,
  } = application

  const nonEmptyString = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

  const validDifficulties: readonly ApplicationProps['difficulty'][] = ['fair-game', 'reach', 'moonshot']

  const validApplicationTypes: readonly ApplicationProps['application_type'][] = ['tailored-fully', 'quick-apply', 'tailored-resume']

  const validStatuses: readonly SettableStatus[] = ['active', 'contacted', 'rejected']

  if (
    !nonEmptyString(company) ||
    !nonEmptyString(role) ||
    !nonEmptyString(location) ||
    !isValidatingApplicationDate(applied_date) ||
    !validApplicationTypes.includes(application_type as ApplicationProps['application_type']) ||
    !nonEmptyString(source) ||
    !validDifficulties.includes(difficulty as ApplicationProps['difficulty']) ||
    (notes !== undefined && typeof notes !== 'string') ||
    (status !== undefined && !validStatuses.includes(status as SettableStatus))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Missing required fields: company, role, applied_date, application_type, source, difficulty, location',
    })
  }

  const validatedApplication: ApplicationProps = {
    company,
    role,
    location,
    applied_date,
    difficulty: difficulty as ApplicationProps['difficulty'],
    application_type: application_type as ApplicationProps['application_type'],
    source,
    ...(notes !== undefined && { notes: notes as string }),
    ...(status !== undefined && { status: status as SettableStatus }),
  }

  try {
    const result = await pool.query(
      `INSERT INTO applications
            (company, role, location, applied_date, difficulty, status, application_type, source, notes)
            VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'active'), $7, $8, $9)
            RETURNING id`,
      [
        validatedApplication.company,
        validatedApplication.role,
        validatedApplication.location,
        validatedApplication.applied_date,
        validatedApplication.difficulty,
        validatedApplication.status ?? null,
        validatedApplication.application_type,
        validatedApplication.source,
        validatedApplication.notes ?? null,
      ]
    )

    const createdResult = await pool.query(
      `SELECT *
            FROM applications_with_computed_status
            WHERE id = $1`,
      [result.rows[0].id]
    )

    return res.status(201).json(createdResult.rows[0])
  } catch (err) {
    console.error('Error creating application:', err)
    return res.status(500).json({ error: 'Failed to create application' })
  }
}

export async function getApplications(_req: Request, res: Response) {
  try {
    const result = await pool.query(`SELECT * FROM applications_with_computed_status ORDER BY applied_date DESC`)
    return res.json(result.rows)
  } catch (err) {
    console.error('Error fetching applications:', err)
    return res.status(500).json({ error: 'Failed to fetch applications' })
  }
}


export async function updateApplicationTable(req: Request<{ id: string }, unknown, unknown>, res: Response) {
  const { id } = req.params
  const body = req.body
  const applicationId = Number(id)

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid application id'
    })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      message: 'Invalid request body'
    })
  }

  const updates = body as Record<string, unknown>
  const suppliedFields = Object.keys(updates)

  if (suppliedFields.length === 0) {
    return res.status(400).json({ message: 'No fields provided to update' })
  }


  const editableFields: readonly EditableField[] = [
    'company',
    'role',
    'location',
    'applied_date',
    'difficulty',
    'status',
    'application_type',
    'source',
    'notes',
  ] as const

  const validStatuses: readonly SettableStatus[] = ['active', 'contacted', 'rejected']
  const validDifficulties: readonly ApplicationProps['difficulty'][] = ['fair-game', 'reach', 'moonshot']
  const validApplicationTypes: readonly ApplicationProps['application_type'][] = ['tailored-fully', 'tailored-resume', 'quick-apply']

  if (suppliedFields.some(field => !editableFields.includes(field as EditableField))) {
    return res.status(400).json({
      message: 'Invalid field provided'
    })
  }

  if (updates.company !== undefined && (typeof updates.company !== 'string' || updates.company.trim() === '')) {
    return res.status(400).json({
      message: 'Invalid company provided'
    })
  }

  if (updates.role !== undefined && (typeof updates.role !== 'string' || updates.role.trim() === '')) {
    return res.status(400).json({
      message: 'Invalid role provided'
    })
  }

  if (updates.location !== undefined && (typeof updates.location !== 'string' || updates.location.trim() === '')) {
    return res.status(400).json({
      message: 'Invalid location provided'
    })
  }

  if (updates.applied_date !== undefined && !isValidatingApplicationDate(updates.applied_date)) {
    return res.status(400).json({
      message: 'Applied Date must be a valid date and not into the future'
    })
  }


  if (updates.application_type !== undefined && !validApplicationTypes.includes(updates.application_type as ApplicationProps['application_type'])) {
    return res.status(400).json({
      message: 'Invalid application type provided'
    })
  }

  if (updates.source !== undefined && (typeof updates.source !== 'string' || updates.source.trim() === '')) {
    return res.status(400).json({
      message: 'Invalid source provided',
    })
  }

  if (updates.notes !== undefined && typeof updates.notes !== 'string') {
    return res.status(400).json({
      message: 'Invalid notes provided'
    })
  }

  if (updates.status !== undefined && !validStatuses.includes(updates.status as SettableStatus)) {
    return res.status(400).json({
      message: 'Invalid status provided'
    })
  }

  if (updates.difficulty !== undefined && !validDifficulties.includes(updates.difficulty as ApplicationProps['difficulty'])) {
    return res.status(400).json({
      message: 'Invalid change in difficulty provided'
    })
  }

  try {
    const updatedResult = await pool.query(
      `UPDATE applications
   SET ${suppliedFields.map((field, index) => `${field} = $${index + 1}`).join(', ')}
   WHERE id = $${suppliedFields.length + 1}
   RETURNING *`,
      [...suppliedFields.map(field => updates[field]), applicationId]
    )
    if (updatedResult.rowCount === 0) {
      return res.status(404).json({
        message: 'Application not found'
      })
    }
    const applicationResult = await pool.query(
      `SELECT *
   FROM applications_with_computed_status
   WHERE id = $1`,
      [applicationId]
    )
    return res.status(200).json(applicationResult.rows[0])
  } catch (error) {
    console.error('failed updating error', error)
    res.status(500).json({ error: 'Failed to update application' })
  }
}

export async function deleteJob(req: Request<{ id: string }, unknown, unknown>, res: Response) {
  const { id } = req.params
  const applicationId = Number(id)

  if (!Number.isInteger(applicationId) || applicationId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid application id'
    })
  }

  const deletableJobId = `DELETE FROM Applications where id = $1;`

  try {
    const deleteResult = await pool.query(deletableJobId, [applicationId])
    if (deleteResult.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      })
    }
    return res.status(200).json({
      success: true,
      message: 'Application deleted successfully'
    })
  } catch (error) {
    console.error('failed deleting error', error)
    return res.status(500).json({
      success: false,
      message: 'Failed to delete application',
    })
  }
}
