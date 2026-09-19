import { Router } from 'express'

import {
    getApplications,
    createApplication,
    updateApplicationTable
} from '@/Controllers/application.controller'

const router = Router()

router.get('/applications', getApplications)
router.post('/applications', createApplication)
router.patch('/applications/:id', updateApplicationTable)

export default router