'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/app/services/notificationsService';
import { NotificationItem } from '@/app/types/notifications';

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setNotifications(await fetchNotifications());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron cargar las notificaciones.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      setNotifications(await fetchNotifications());
      setError(null);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron actualizar las notificaciones.',
      );
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
    const intervalId = window.setInterval(
      () => void refreshNotifications(),
      60_000,
    );
    window.addEventListener('focus', refreshNotifications);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshNotifications);
    };
  }, [loadNotifications, refreshNotifications]);

  const openNotification = async (notification: NotificationItem) => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      if (!notification.is_read) {
        await markNotificationRead(notification.id);
        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id ? { ...item, is_read: true } : item,
          ),
        );
      }

      if (notification.link?.startsWith('/user/')) {
        router.push(notification.link);
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo actualizar la notificación.',
      );
    } finally {
      setSaving(false);
    }
  };

  const markAllRead = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, is_read: true })),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron marcar como leídas.',
      );
    } finally {
      setSaving(false);
    }
  };

  const hasUnread = notifications.some((notification) => !notification.is_read);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notificaciones</h1>
          <p className="text-sm text-gray-300">
            Actualizaciones sobre tus comunidades y publicaciones.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void refreshNotifications()}
            disabled={loading || saving}
            className="rounded bg-neutral-700 px-4 py-2 text-sm hover:bg-neutral-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Actualizar
          </button>
          <button
            type="button"
            onClick={() => void markAllRead()}
            disabled={!hasUnread || saving}
            className="rounded bg-neutral-700 px-4 py-2 text-sm hover:bg-neutral-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Marcar todas como leídas
          </button>
        </div>
      </header>

      {error && (
        <section className="rounded-lg border border-red-800 bg-red-950/40 p-4">
          <p role="alert" className="text-red-300">
            {error}
          </p>
          {!notifications.length && (
            <button
              type="button"
              onClick={() => void loadNotifications()}
              className="mt-3 rounded bg-neutral-700 px-3 py-1.5 text-sm hover:bg-neutral-600"
            >
              Reintentar
            </button>
          )}
        </section>
      )}

      {loading ? (
        <p role="status">Cargando notificaciones...</p>
      ) : notifications.length === 0 ? (
        <section className="rounded-xl bg-bgComponents p-6 text-gray-300">
          Todavía no tienes notificaciones.
        </section>
      ) : (
        <ul className="space-y-3">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <button
                type="button"
                onClick={() => void openNotification(notification)}
                disabled={saving}
                className={`w-full rounded-xl border p-4 text-left transition hover:border-greenIn disabled:cursor-wait ${
                  notification.is_read
                    ? 'border-neutral-700 bg-bgComponents'
                    : 'border-greenIn/70 bg-bgComponents'
                }`}
              >
                <span className="flex items-start justify-between gap-4">
                  <span>
                    <span className="block font-medium">
                      {notification.message}
                    </span>
                    <span className="mt-1 block text-sm text-gray-400">
                      {notification.actor?.name
                        ? `Por ${notification.actor.name} · `
                        : ''}
                      {new Date(notification.createdAt).toLocaleString('es-AR')}
                    </span>
                    {notification.link && (
                      <span className="mt-2 block text-sm text-greenIn">
                        Ver actualización
                      </span>
                    )}
                  </span>
                  {!notification.is_read && (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-greenIn" aria-label="No leída" />
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
