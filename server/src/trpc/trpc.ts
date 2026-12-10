import { initTRPC, TRPCError } from '@trpc/server'
import type { ApplicationProps, ApplicationStatus, SettableStatus } from '../types/types'
import { pool } from '../db'

type ApplicationRow = Omit<ApplicationProps, 'applied_date' | 'created_at'> & {
    applied_date: Date | string
    created_at: Date | string
}

const t = initTRPC.create()

export const appRouter = t.router({
    getApplications: t.procedure.query(async () => {
        try {
            const result = await pool.query<ApplicationRow>(
                `SELECT * FROM applications_with_computed_status
         ORDER BY applied_date DESC`
            )

            return result.rows
        } catch (err) {
            console.error('Error fetching applications:', err)

            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to fetch applications',
                cause: err,
            })
        }
    }),
})

export type AppRouter = typeof appRouter
