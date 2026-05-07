import { Router } from 'express';
import { listHoldings, addHolding, deleteHolding } from '../controllers/portfolioController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', listHoldings);
router.post('/', addHolding);
router.delete('/:id', deleteHolding);

export default router;
