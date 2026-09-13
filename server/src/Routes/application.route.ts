import { Router } from 'express'

import {
    getApplications,
    createApplication,
} from '@/Controllers/application.controller'

const router = Router()

router.get('/applications', getApplications)
router.post('/applications', createApplication)

export default router