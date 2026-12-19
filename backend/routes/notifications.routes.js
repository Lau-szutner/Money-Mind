import express from 'express';
import { authenticateToken } from '../middlewares/authenticateToken.js';
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notifications.controller.js';

const router = express.Router();

router.get('/', authenticateToken, getNotifications);
router.get('/unread-count', authenticateToken, getUnreadNotificationCount);
router.put('/read-all', authenticateToken, markAllNotificationsRead);
router.put('/:id/read', authenticateToken, markNotificationRead);

export default router;
