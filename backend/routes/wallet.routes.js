import express from 'express';
import { authenticateToken } from '../middlewares/authenticateToken.js';
import {
  createGoal,
  createGoalContribution,
  deleteGoal,
  getGoals,
  updateGoal,
} from '../controllers/walletGoals.controller.js';

const router = express.Router();

router.get('/goals', authenticateToken, getGoals);
router.post('/goals', authenticateToken, createGoal);
router.post('/goals/:id/contributions', authenticateToken, createGoalContribution);
router.put('/goals/:id', authenticateToken, updateGoal);
router.delete('/goals/:id', authenticateToken, deleteGoal);
export default router;
