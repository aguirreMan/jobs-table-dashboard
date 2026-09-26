import type { Request, Response } from 'express'
import type { ApplicationProps, SettableStatus, UpdateStatusBody } from '@/types/types'
import { pool } from '@/db'


export async function createApplication(req: Request, res: Response) {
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
    }: ApplicationProps = req.body

    if (!company || !role || !applied_date || !application_type) {
        return res.status(400).json({
            error: 'Missing required fields: company, role, applied_date, application_type',
        })
    }

    try {
        const result = await pool.query(
            `INSERT INTO applications
            (company, role, location, applied_date, difficulty, status, application_type, source, notes)
            VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'active'), $7, $8, $9)
            RETURNING id`,
            [
                company,
                role,
                location ?? null,
                applied_date,
                difficulty ?? null,
                status,
                application_type,
                source ?? null,
                notes ?? null,
            ]
        )

        const createdResult = await pool.query(
            `SELECT *
            FROM applications_with_computed_status
            WHERE id = $1`,
            [result.rows[0].id]
        )

        res.status(201).json(createdResult.rows[0])
    } catch (err) {
        console.error('Error creating application:', err)
        res.status(500).json({ error: 'Failed to create application' })
    }
}

export async function getApplications(_req: Request, res: Response) {
    try {
        const result = await pool.query(`SELECT * FROM applications_with_computed_status ORDER BY applied_date DESC`)
        res.json(result.rows)
    } catch (err) {
        console.error('Error fetching applications:', err)
        res.status(500).json({ error: 'Failed to fetch applications' })
    }
}

export async function updateApplicationTable(req: Request<{ id: string }, any, UpdateStatusBody>, res: Response) {
    const { id } = req.params
    const { status } = req.body

    const validStatus: SettableStatus[] = ['active', 'contacted', 'rejected']

    if (!validStatus.includes(status)) {
        return res.status(400).json({
            message: 'Invalid application status'
        })
    }

    try {
        const updatedResult = await pool.query(
            `UPDATE applications
            SET status = $1
            WHERE id = $2
            RETURNING *`,
            [status, id]
        )
        if (updatedResult.rowCount === 0) {
            return res.status(404).json({
                message: 'Application not found'
            })
        }
        return res.status(200).json(updatedResult.rows[0])
    } catch (error) {
        console.error('failed updating error', error)
        res.status(500).json({ error: 'Failed to update application' })
    }
}

export async function deleteJob(req: Request, res: Response) {
    const { id } = req.params

    const deletableJobId = `DELETE FROM Applications where id = \$1 RETURNING *;`


    try {
        const deleteResult = await pool.query(deletableJobId, [id])
        if (deleteResult.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: `Item with ID ${id} not found.`
            })
        }

        return res.status(200).json({
            success: true,
            message: `Application with ID ${id} has been deleted sucessfully`
        })
    } catch (error) {
        console.error('Database error during deletion:', error)
        return res.status(500).json({
            success: false,
            message: 'An internal server error occurred while deleting the resource.'
        })
    }
}