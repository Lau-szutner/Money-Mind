import express from 'express';
import {
  createUser,
  getCurrentUser,
  doLogin,
} from '../controllers/users.controller.js';
import { authenticateToken } from '../middlewares/authenticateToken.js';

const router = express.Router();

router.get('/me', authenticateToken, getCurrentUser);
router.post('/', createUser);
router.post('/login', doLogin);

export default router;
