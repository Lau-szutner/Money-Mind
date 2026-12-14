import { Notification, User } from '../models/index.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { user_id: req.userId },
      include: [{ model: User, as: 'actor', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    return res.status(200).json(notifications);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudieron cargar las notificaciones' });
  }
};

export const getUnreadNotificationCount = async (req, res) => {
  try {
    const count = await Notification.count({
      where: { user_id: req.userId, is_read: false },
    });
    return res.status(200).json({ count });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: 'No se pudo obtener el total de notificaciones nuevas' });
  }
};

export const markNotificationRead = async (req, res) => {
  const notificationId = Number(req.params.id);
  if (!Number.isInteger(notificationId) || notificationId <= 0) {
    return res.status(400).json({ error: 'Notificación no válida' });
  }

  try {
    const notification = await Notification.findOne({
      where: { id: notificationId, user_id: req.userId },
    });
    if (!notification) {
      return res.status(404).json({ error: 'Notificación no encontrada' });
    }

    if (!notification.is_read) {
      await notification.update({ is_read: true });
    }
    return res.status(200).json({ message: 'Notificación marcada como leída' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo actualizar la notificación' });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.update(
      { is_read: true },
      { where: { user_id: req.userId, is_read: false } },
    );
    return res
      .status(200)
      .json({ message: 'Todas las notificaciones están leídas' });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: 'No se pudieron marcar todas como leídas' });
  }
};
