import { Router } from 'express';
import passport from '../middleware/passport.js';
import { signup, login, me } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../utils/jwt.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', requireAuth, me);

// ----- Google OAuth -----
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=oauth_failed`,
  }),
  (req, res) => {
    const token = signToken({ sub: req.user.id, email: req.user.email });
    const frontend = process.env.FRONTEND_URL || 'http://localhost:5173';
    // Pass token via URL fragment so it's not logged on servers/proxies
    res.redirect(`${frontend}/auth/callback#token=${token}`);
  }
);

export default router;
