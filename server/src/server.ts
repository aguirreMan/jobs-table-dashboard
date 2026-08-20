import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { pool } from '@/db'
import type { ApplicationProps } from '@/types/types'


const app = express()
const PORT = process.env.PORT || 3000

const vitePort = process.env.VITE_PORT || 5173

const corsOption = {
  origin: `http://localhost:${vitePort}`,
}

app.use(express.json())
app.use(cors(corsOption))

app.post('/applications', async (req, res) => {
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
  } : ApplicationProps = req.body

  // Basic validation for required fields (matches your NOT NULL columns)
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
       RETURNING *`,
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

    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error('Error creating application:', err)
    res.status(500).json({ error: 'Failed to create application' })
  }
})

app.get('/applications', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM applications')
    res.json(result.rows)
  } catch (err) {
    console.error('Error fetching applications:', err)
    res.status(500).json({ error: 'Failed to fetch applications' })
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
