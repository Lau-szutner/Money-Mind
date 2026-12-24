import { useState } from 'react';
import { PostCommentType } from '@/app/types/communities';
import { formatDate } from '@/app/utils/formatters';
import { CommentComposer } from '@/app/user/community/components/CommentComposer';
import { ReportContentButton } from '@/app/user/community/components/ReportContentButton';
import { useAuthContext } from '@/context/AuthProvider';
import { useConfirmation } from '@/app/hooks/useConfirmation';

export interface ThreadedComment extends PostCommentType {
  replies: ThreadedComment[];
}

interface CommentThreadProps {
  comment: ThreadedComment;
  depth: number;
  onReply: (parentCommentId: number, body: string) => Promise<void>;
  onEdit: (commentId: number, body: string) => Promise<void>;
  onDelete: (commentId: number) => Promise<void>;
}

const MAX_VISUAL_DEPTH = 6;

export const CommentThread = ({
  comment,
  depth,
  onReply,
  onEdit,
  onDelete,
}: CommentThreadProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const { user } = useAuthContext();
  const { confirm, dialog } = useConfirmation();
  const isAuthor = user?.id === comment.User.id;

  const hasReplies = comment.replies.length > 0;
  const shouldIndent = depth > 0 && depth <= MAX_VISUAL_DEPTH;

  const handleReply = async (body: string) => {
    await onReply(comment.id, body);
    setReplying(false);
  };

  const handleEdit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editBody.trim() || actionLoading) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await onEdit(comment.id, editBody.trim());
      setEditing(false);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'No se pudo editar',
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (actionLoading) return;
    if (
      !(await confirm(
        '¿Seguro que quieres eliminar este comentario y sus respuestas?',
        { destructive: true, confirmLabel: 'Eliminar comentario' },
      ))
    ) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await onDelete(comment.id);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'No se pudo eliminar',
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <li className="relative list-none">
      {/* Codo horizontal que conecta la línea del padre con este comentario */}
      {shouldIndent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-4 top-0 h-5 w-4 rounded-bl-md border-b border-l border-neutral-600"
        />
      )}

      <div className="flex items-stretch gap-2">
        {/* Columna izquierda: avatar/guía + línea vertical clicable para colapsar */}
        <div className="flex w-5 shrink-0 flex-col items-center">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={
              collapsed
                ? 'Expandir hilo de comentarios'
                : 'Colapsar hilo de comentarios'
            }
            className="group relative flex h-full w-full flex-col items-center focus:outline-none"
          >
            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-700 text-[10px] font-bold text-greenIn ring-2 ring-neutral-900">
              {comment.User.name.slice(0, 1).toUpperCase()}
            </span>

            {/* Línea vertical continua hacia las respuestas */}
            {!collapsed && hasReplies && (
              <span className="mt-1 w-px flex-1 bg-neutral-700 transition-colors group-hover:bg-greenIn" />
            )}
          </button>
        </div>

        {/* Cuerpo del comentario */}
        <div className="min-w-0 flex-1">
          <div className="rounded-lg bg-neutral-800/90 p-3">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-gray-400">
              <span className="font-semibold text-greenIn">
                {comment.User.name}
              </span>
              <span>{formatDate(comment.createdAt)}</span>
              {collapsed && (
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  className="text-greenIn hover:underline"
                >
                  (+ {comment.replies.length}{' '}
                  {comment.replies.length === 1 ? 'respuesta' : 'respuestas'})
                </button>
              )}
            </div>

            {!collapsed && (
              <>
                {editing ? (
                  <form onSubmit={handleEdit} className="space-y-2">
                    <textarea
                      value={editBody}
                      onChange={(event) => setEditBody(event.target.value)}
                      maxLength={2000}
                      disabled={actionLoading}
                      className="w-full resize-none rounded-md bg-neutral-900 p-2 text-sm text-white"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={!editBody.trim() || actionLoading}
                        className="rounded bg-greenIn px-3 py-1 text-xs font-semibold text-black disabled:opacity-50"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditBody(comment.body);
                          setEditing(false);
                          setActionError(null);
                        }}
                        className="rounded bg-neutral-700 px-3 py-1 text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="whitespace-pre-wrap wrap-break-words text-sm">
                    {comment.body}
                  </p>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReplying((current) => !current)}
                    aria-expanded={replying}
                    className="text-xs font-semibold text-greenIn hover:underline"
                  >
                    {replying ? 'Cancelar respuesta' : 'Responder'}
                  </button>
                  <ReportContentButton
                    targetType="comment"
                    targetId={comment.id}
                    authorId={comment.User.id}
                  />
                  {isAuthor && !editing && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="text-xs text-gray-300 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete()}
                        disabled={actionLoading}
                        className="text-xs text-red-400 hover:underline disabled:opacity-50"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </div>

                {actionError && (
                  <p role="alert" className="mt-2 text-xs text-red-400">
                    {actionError}
                  </p>
                )}

                {replying && (
                  <div className="mt-3">
                    <CommentComposer
                      placeholder={`Responder a ${comment.User.name}...`}
                      buttonLabel="Responder"
                      onSubmit={handleReply}
                      onCancel={() => setReplying(false)}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Respuestas anidadas: alineadas justo debajo del rail del padre */}
          {!collapsed && hasReplies && (
            <ul className="relative mt-2 space-y-2 pl-4">
              {comment.replies.map((reply) => (
                <CommentThread
                  key={reply.id}
                  comment={reply}
                  depth={depth + 1}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          )}
        </div>
      </div>
      {dialog}
    </li>
  );
};
