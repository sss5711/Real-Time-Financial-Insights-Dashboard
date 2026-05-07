import { Router } from 'express';
import { ask, sentiment, history } from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/ask', requireAuth, ask);
router.get('/sentiment/:symbol', sentiment);
router.get('/history', requireAuth, history);

export default router;
