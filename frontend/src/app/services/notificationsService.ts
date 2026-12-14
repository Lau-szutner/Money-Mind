import Cookies from 'js-cookie';
import { NotificationItem } from '@/app/types/notifications';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

const getErrorMessage = async (
  response: Response,
  fallback: string,
): Promise<string> => {
  if (response.headers.get('content-type')?.includes('application/json')) {
    const data = await response.json();
    return data.error || data.message || fallback;
  }
  return `${fallback} (HTTP ${response.status})`;
};

const authHeaders = () => {
  const token = Cookies.get('authToken');
  if (!token) throw new Error('No estás autenticado');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

const notifyCountChanged = () => {
  window.dispatchEvent(new Event('notifications:updated'));
};

export const fetchNotifications = async (): Promise<NotificationItem[]> => {
  const response = await fetch(`${apiUrl}/notifications`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'No se pudieron cargar las notificaciones'),
    );
  }
  const notifications: NotificationItem[] = await response.json();
  if (!Array.isArray(notifications)) {
    throw new Error('El servidor devolvió una lista de notificaciones inválida');
  }
  return notifications;
};

export const fetchUnreadNotificationCount = async (): Promise<number> => {
  const response = await fetch(`${apiUrl}/notifications/unread-count`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'No se pudo consultar el contador'),
    );
  }
  const data: { count: number } = await response.json();
  if (!Number.isInteger(data.count) || data.count < 0) {
    throw new Error('El servidor devolvió un contador de notificaciones inválido');
  }
  return data.count;
};

export const markNotificationRead = async (id: number): Promise<void> => {
  const response = await fetch(`${apiUrl}/notifications/${id}/read`, {
    method: 'PUT',
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'No se pudo marcar como leída'),
    );
  }
  notifyCountChanged();
};

export const markAllNotificationsRead = async (): Promise<void> => {
  const response = await fetch(`${apiUrl}/notifications/read-all`, {
    method: 'PUT',
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response, 'No se pudieron marcar como leídas'),
    );
  }
  notifyCountChanged();
};
