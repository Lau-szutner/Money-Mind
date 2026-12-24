'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  fetchCommunityJoinRequests,
  getCommunityBySlug,
  reviewCommunityJoinRequest,
} from '@/app/services/communityServices';
import {
  fetchCommunityModerationHistory,
  fetchCommunityModerationMembers,
  fetchCommunityReports,
  reviewCommunityReport,
  updateCommunityMemberRole,
  updateCommunityMemberStatus,
} from '@/app/services/communityModerationService';
import { Community, CommunityJoinRequest, CommunityRole } from '@/app/types/communities';
import {
  CommunityModerationAction,
  CommunityModerationMember,
  CommunityReport,
} from '@/app/types/moderation';
import { useAuthContext } from '@/context/AuthProvider';
import { useConfirmation } from '@/app/hooks/useConfirmation';

type DashboardTab = 'requests' | 'members' | 'reports' | 'history';
type ManagerRole = 'owner' | 'admin' | 'moderator';

const isManagerRole = (role: Community['membershipRole']): role is ManagerRole =>
  role === 'owner' || role === 'admin' || role === 'moderator';

const roleLabels: Record<CommunityRole, string> = {
  member: 'Miembro',
  moderator: 'Moderador',
  admin: 'Administrador',
};

const reportReasonLabels: Record<string, string> = {
  spam: 'Spam',
  harassment: 'Acoso o insultos',
  scam: 'Estafa',
  misleading_financial_advice: 'Consejo financiero engañoso',
  other: 'Otro',
};

const actionLabels: Record<string, string> = {
  role_changed: 'Cambió un rol',
  member_banned: 'Suspendió a un miembro',
  member_restored: 'Restauró una membresía',
  member_removed: 'Expulsó a un miembro',
  reported_content_removed: 'Eliminó contenido reportado',
  report_dismissed: 'Descartó un reporte',
};

export default function CommunityModerationPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isChecking } = useAuthContext();
  const { confirm, prompt, dialog } = useConfirmation();
  const [community, setCommunity] = useState<Community | null>(null);
  const [role, setRole] = useState<Community['membershipRole']>(null);
  const [requests, setRequests] = useState<CommunityJoinRequest[]>([]);
  const [members, setMembers] = useState<CommunityModerationMember[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [history, setHistory] = useState<CommunityModerationAction[]>([]);
  const [tab, setTab] = useState<DashboardTab>('requests');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (isChecking) return;
    if (!user) {
      setError('Inicia sesión para administrar esta comunidad.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const communityData = await getCommunityBySlug(slug);
      const managerRole = communityData.membershipRole;
      if (!isManagerRole(managerRole)) {
        setCommunity(communityData);
        setRole(managerRole);
        return;
      }

      const [memberList, reportList, actionHistory, pendingRequests] =
        await Promise.all([
          fetchCommunityModerationMembers(communityData.id),
          fetchCommunityReports(communityData.id),
          fetchCommunityModerationHistory(communityData.id),
          managerRole === 'owner'
            ? fetchCommunityJoinRequests(communityData.id)
            : Promise.resolve([]),
        ]);
      setCommunity(communityData);
      setRole(managerRole);
      setMembers(memberList);
      setReports(reportList);
      setHistory(actionHistory);
      setRequests(pendingRequests);
      if (managerRole !== 'owner') {
        setTab((current) => (current === 'requests' ? 'members' : current));
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo cargar el panel de moderación.',
      );
    } finally {
      setLoading(false);
    }
  }, [isChecking, slug, user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleRequest = async (
    request: CommunityJoinRequest,
    action: 'approve' | 'reject',
  ) => {
    if (!community || busy) return;
    if (
      action === 'reject' &&
      !(await confirm(
        `¿Rechazar la solicitud de ${request.User?.name ?? 'este usuario'}?`,
        { destructive: true, confirmLabel: 'Rechazar solicitud' },
      ))
    ) {
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await reviewCommunityJoinRequest(
        community.id,
        request.user_id,
        action,
      );
      setRequests((current) =>
        current.filter((item) => item.user_id !== request.user_id),
      );
      setNotice(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo revisar la solicitud.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRoleChange = async (
    member: CommunityModerationMember,
    nextRole: CommunityRole,
  ) => {
    if (!community || busy || member.is_owner) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateCommunityMemberRole(community.id, member.user_id, nextRole);
      setMembers((current) =>
        current.map((item) =>
          item.user_id === member.user_id ? { ...item, role: nextRole } : item,
        ),
      );
      setNotice(`Rol actualizado para ${member.User?.name ?? 'el miembro'}.`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo actualizar el rol.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleMemberAction = async (
    member: CommunityModerationMember,
    action: 'ban' | 'restore' | 'remove',
  ) => {
    if (!community || busy || member.is_owner) return;
    const reason =
      action === 'restore'
        ? ''
        : await prompt(
            action === 'ban'
              ? 'Motivo de la suspensión (opcional):'
              : 'Motivo de la expulsión (opcional):',
            {
              title: action === 'ban' ? 'Suspender miembro' : 'Expulsar miembro',
              inputLabel: 'Motivo (opcional)',
              confirmLabel: 'Continuar',
              destructive: action === 'remove',
            },
          );
    if (reason === null) return;
    if (
      action === 'remove' &&
      !(await confirm(
        `¿Expulsar a ${member.User?.name ?? 'este miembro'} de la comunidad?`,
        { destructive: true, confirmLabel: 'Expulsar miembro' },
      ))
    ) {
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateCommunityMemberStatus(
        community.id,
        member.user_id,
        action,
        reason,
      );
      setMembers((current) =>
        action === 'remove'
          ? current.filter((item) => item.user_id !== member.user_id)
          : current.map((item) =>
              item.user_id === member.user_id
                ? {
                    ...item,
                    status: action === 'ban' ? 'banned' : 'active',
                  }
                : item,
            ),
      );
      setNotice(
        action === 'ban'
          ? 'Miembro suspendido.'
          : action === 'restore'
            ? 'Membresía restaurada.'
            : 'Miembro expulsado.',
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo actualizar la membresía.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReport = async (
    report: CommunityReport,
    action: 'remove' | 'dismiss',
  ) => {
    if (!community || busy) return;
    if (
      action === 'remove' &&
      !(await confirm('¿Eliminar el contenido reportado?', {
        destructive: true,
        confirmLabel: 'Eliminar contenido',
      }))
    ) {
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await reviewCommunityReport(community.id, report.id, action);
      setReports((current) =>
        current.filter((item) => item.id !== report.id),
      );
      setNotice(
        action === 'remove'
          ? 'Contenido eliminado y reporte resuelto.'
          : 'Reporte descartado.',
      );
      await loadDashboard();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo revisar el reporte.',
      );
    } finally {
      setBusy(false);
    }
  };

  const owner = role === 'owner';
  const tabs: { value: DashboardTab; label: string }[] = [
    ...(owner ? [{ value: 'requests' as const, label: 'Solicitudes' }] : []),
    { value: 'members', label: 'Miembros' },
    { value: 'reports', label: 'Reportes' },
    { value: 'history', label: 'Historial' },
  ];

  if (loading || isChecking) {
    return <p role="status">Cargando panel de moderación...</p>;
  }

  if (!community || !isManagerRole(role)) {
    return (
      <main className="space-y-4 rounded-xl bg-bgComponents p-6">
        <h1 className="text-2xl font-bold">Acceso restringido</h1>
        <p>Solo el propietario, administradores y moderadores pueden entrar.</p>
        <Link
          href={`/user/community/${encodeURIComponent(slug)}`}
          className="inline-flex text-greenIn hover:underline"
        >
          Volver a la comunidad
        </Link>
        {error && <p role="alert" className="text-red-400">{error}</p>}
      </main>
    );
  }

  return (
    <main className="space-y-5">
      <Link
        href={`/user/community/${encodeURIComponent(slug)}`}
        className="inline-flex text-greenIn hover:underline"
      >
        ← Volver a la comunidad
      </Link>

      <section className="rounded-xl bg-bgComponents p-5 sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              Moderación de {community.name}
            </h1>
            <p className="mt-1 text-sm text-gray-300">
              Rol actual: {role === 'owner' ? 'Propietario' : roleLabels[role]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={busy}
            className="rounded bg-neutral-700 px-4 py-2 text-sm hover:bg-neutral-600 disabled:opacity-50"
          >
            Actualizar
          </button>
        </header>

        <div className="mt-5 flex flex-wrap gap-2 border-b border-neutral-700">
          {tabs.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setTab(item.value)}
              className={`border-b-2 px-3 py-2 text-sm ${
                tab === item.value
                  ? 'border-greenIn text-greenIn'
                  : 'border-transparent text-gray-300 hover:text-white'
              }`}
            >
              {item.label}
              {item.value === 'requests' && requests.length > 0
                ? ` (${requests.length})`
                : item.value === 'reports' && reports.length > 0
                  ? ` (${reports.length})`
                  : ''}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 text-red-400">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 text-greenIn">
            {notice}
          </p>
        )}

        {tab === 'requests' && owner && (
          <section className="mt-5 space-y-3">
            <h2 className="text-lg font-semibold">Solicitudes pendientes</h2>
            {requests.length === 0 ? (
              <p className="text-gray-300">No hay solicitudes pendientes.</p>
            ) : (
              requests.map((request) => (
                <article
                  key={request.user_id}
                  className="flex flex-col gap-3 rounded-lg border border-neutral-700 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {request.User?.name ?? `Usuario ${request.user_id}`}
                    </p>
                    <p className="text-sm text-gray-400">
                      Solicitó acceso el{' '}
                      {new Date(request.joined_at).toLocaleDateString('es-AR')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRequest(request, 'approve')}
                      className="rounded bg-greenIn px-4 py-2 font-semibold text-black disabled:opacity-50"
                    >
                      Aceptar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleRequest(request, 'reject')}
                      className="rounded bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      Rechazar
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {tab === 'members' && (
          <section className="mt-5 space-y-3">
            <h2 className="text-lg font-semibold">Miembros y roles</h2>
            {members.length === 0 ? (
              <p className="text-gray-300">No hay miembros para mostrar.</p>
            ) : (
              members.map((member) => {
                const canManageMember =
                  !member.is_owner &&
                  (owner || member.role === 'member');
                return (
                  <article
                    key={member.user_id}
                    className="flex flex-col gap-3 rounded-lg border border-neutral-700 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold">
                        {member.User?.name ?? `Usuario ${member.user_id}`}
                        {member.is_owner && (
                          <span className="ml-2 text-xs text-greenIn">
                            Propietario
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-400">
                        {roleLabels[member.role]} ·{' '}
                        {member.status === 'banned' ? 'Suspendido' : 'Activo'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {owner && !member.is_owner && member.status === 'active' && (
                        <label className="sr-only" htmlFor={`role-${member.user_id}`}>
                          Rol de {member.User?.name ?? member.user_id}
                        </label>
                      )}
                      {owner && !member.is_owner && member.status === 'active' && (
                        <select
                          id={`role-${member.user_id}`}
                          value={member.role}
                          disabled={busy}
                          onChange={(event) =>
                            void handleRoleChange(
                              member,
                              event.target.value as CommunityRole,
                            )
                          }
                          className="rounded bg-neutral-800 px-3 py-2 text-sm"
                        >
                          <option value="member">Miembro</option>
                          <option value="moderator">Moderador</option>
                          <option value="admin">Administrador</option>
                        </select>
                      )}
                      {canManageMember &&
                        (member.status === 'banned' ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void handleMemberAction(member, 'restore')
                            }
                            className="rounded bg-greenIn px-3 py-2 text-sm font-semibold text-black disabled:opacity-50"
                          >
                            Restaurar
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleMemberAction(member, 'ban')
                              }
                              className="rounded bg-amber-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Suspender
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                void handleMemberAction(member, 'remove')
                              }
                              className="rounded bg-red-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              Expulsar
                            </button>
                          </>
                        ))}
                    </div>
                  </article>
                );
              })
            )}
          </section>
        )}

        {tab === 'reports' && (
          <section className="mt-5 space-y-3">
            <h2 className="text-lg font-semibold">Reportes pendientes</h2>
            {reports.length === 0 ? (
              <p className="text-gray-300">No hay reportes pendientes.</p>
            ) : (
              reports.map((report) => (
                <article
                  key={report.id}
                  className="space-y-3 rounded-lg border border-neutral-700 p-4"
                >
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <p>
                      Reportado por{' '}
                      <strong>{report.reporter?.name ?? 'Usuario'}</strong>
                    </p>
                    <p className="text-gray-400">
                      {new Date(report.createdAt).toLocaleString('es-AR')}
                    </p>
                  </div>
                  <p className="text-sm text-amber-300">
                    {reportReasonLabels[report.reason] ?? report.reason}
                  </p>
                  {report.details && (
                    <p className="text-sm text-gray-300">{report.details}</p>
                  )}
                  <div className="rounded bg-neutral-900 p-3">
                    <p className="mb-1 text-xs uppercase text-gray-400">
                      {report.target_type === 'post'
                        ? 'Publicación'
                        : 'Comentario'}{' '}
                      · {report.target?.author ?? 'Autor desconocido'}
                    </p>
                    {report.target?.title && (
                      <p className="font-semibold">{report.target.title}</p>
                    )}
                    <p className="whitespace-pre-wrap text-sm text-gray-300">
                      {report.target?.body ?? 'El contenido ya no está disponible.'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleReport(report, 'remove')}
                      className="rounded bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      Eliminar contenido
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleReport(report, 'dismiss')}
                      className="rounded bg-neutral-700 px-4 py-2 text-sm disabled:opacity-50"
                    >
                      Descartar reporte
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {tab === 'history' && (
          <section className="mt-5 space-y-3">
            <h2 className="text-lg font-semibold">Historial de moderación</h2>
            {history.length === 0 ? (
              <p className="text-gray-300">Todavía no hay acciones registradas.</p>
            ) : (
              history.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-lg border border-neutral-700 p-4"
                >
                  <p>
                    <strong>{entry.actor?.name ?? 'Usuario'}</strong>{' '}
                    {actionLabels[entry.action] ?? entry.action}
                    {entry.subject?.name ? `: ${entry.subject.name}` : ''}
                  </p>
                  {entry.reason && (
                    <p className="mt-1 text-sm text-gray-300">{entry.reason}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(entry.createdAt).toLocaleString('es-AR')}
                  </p>
                </article>
              ))
            )}
          </section>
        )}
      </section>
      {dialog}
    </main>
  );
}
