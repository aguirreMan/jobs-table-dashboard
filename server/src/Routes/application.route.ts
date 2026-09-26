import { Router } from 'express'

import {
    getApplications,
    createApplication,
    updateApplicationTable,
    deleteJob
} from '@/Controllers/application.controller'

const router = Router()

router.get('/applications', getApplications)
router.post('/applications', createApplication)
router.patch('/applications/:id', updateApplicationTable)
router.delete('/applications/:id', deleteJob)

export default router