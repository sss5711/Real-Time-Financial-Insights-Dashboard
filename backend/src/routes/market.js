import { Router } from 'express';
import {
  getQuote,
  getAllQuotes,
  getCandles,
  getProfile,
  getNews,
} from '../controllers/marketController.js';

const router = Router();

router.get('/quotes', getAllQuotes);
router.get('/quote/:symbol', getQuote);
router.get('/candles/:symbol', getCandles);
router.get('/profile/:symbol', getProfile);
router.get('/news/:symbol', getNews);

export default router;
