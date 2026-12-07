import express from 'express';
import {
  createUser,
  getCurrentUser,
  doLogin,
  forgotPassword,
  resetPassword,
} from '../controllers/users.controller.js';
import { authenticateToken } from '../middlewares/authenticateToken.js';

const router = express.Router();

router.get('/me', authenticateToken, getCurrentUser);
router.post('/', createUser);
router.post('/login', doLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
