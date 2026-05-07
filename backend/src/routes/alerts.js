import { Router } from 'express';
import { listAlerts, createAlert, deleteAlert } from '../controllers/alertsController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', listAlerts);
router.post('/', createAlert);
router.delete('/:id', deleteAlert);

export default router;
