export type NotificationType =
  | 'community_request_approved'
  | 'community_request_rejected'
  | 'post_commented';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  message: string;
  link: string | null;
  is_read: boolean;
  createdAt: string;
  actor: {
    id: number;
    name: string;
  } | null;
}
