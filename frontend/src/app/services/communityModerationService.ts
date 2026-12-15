import Cookies from 'js-cookie';
import {
  CommunityModerationAction,
  CommunityModerationMember,
  CommunityReport,
  ReportReason,
} from '@/app/types/moderation';
import { CommunityRole } from '@/app/types/communities';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

const authHeaders = () => {
  const token = Cookies.get('authToken');
  if (!token) throw new Error('No estás autenticado');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
};

const parseResponse = async <T>(
  response: Response,
  fallback: string,
): Promise<T> => {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || data?.message || fallback);
  }
  return data as T;
};

export const fetchCommunityModerationMembers = async (
  communityId: number,
): Promise<CommunityModerationMember[]> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/moderation/members`,
    { headers: authHeaders() },
  );
  const data = await parseResponse<CommunityModerationMember[]>(
    response,
    'No se pudieron cargar los miembros',
  );
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de miembros no es válida');
  }
  return data;
};

export const updateCommunityMemberRole = async (
  communityId: number,
  userId: number,
  role: CommunityRole,
): Promise<void> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/members/${userId}/role`,
    {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ role }),
    },
  );
  await parseResponse(response, 'No se pudo actualizar el rol');
};

export const updateCommunityMemberStatus = async (
  communityId: number,
  userId: number,
  action: 'ban' | 'restore' | 'remove',
  reason?: string,
): Promise<void> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/members/${userId}/status`,
    {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ action, reason }),
    },
  );
  await parseResponse(response, 'No se pudo actualizar la membresía');
};

export const fetchCommunityReports = async (
  communityId: number,
): Promise<CommunityReport[]> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/reports`,
    { headers: authHeaders() },
  );
  const data = await parseResponse<CommunityReport[]>(
    response,
    'No se pudieron cargar los reportes',
  );
  if (!Array.isArray(data)) {
    throw new Error('La respuesta de reportes no es válida');
  }
  return data;
};

export const reviewCommunityReport = async (
  communityId: number,
  reportId: number,
  action: 'remove' | 'dismiss',
  reason?: string,
): Promise<void> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/reports/${reportId}`,
    {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ action, reason }),
    },
  );
  await parseResponse(response, 'No se pudo resolver el reporte');
};

export const fetchCommunityModerationHistory = async (
  communityId: number,
): Promise<CommunityModerationAction[]> => {
  const response = await fetch(
    `${apiUrl}/communities/${communityId}/moderation/actions`,
    { headers: authHeaders() },
  );
  const data = await parseResponse<CommunityModerationAction[]>(
    response,
    'No se pudo cargar el historial de moderación',
  );
  if (!Array.isArray(data)) {
    throw new Error('La respuesta del historial no es válida');
  }
  return data;
};

export const submitContentReport = async (
  targetType: 'post' | 'comment',
  targetId: number,
  reason: ReportReason,
  details: string,
): Promise<void> => {
  const route =
    targetType === 'post'
      ? `/posts/${targetId}/report`
      : `/posts/comments/${targetId}/report`;
  const response = await fetch(`${apiUrl}${route}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ reason, details }),
  });
  await parseResponse(response, 'No se pudo enviar el reporte');
};
