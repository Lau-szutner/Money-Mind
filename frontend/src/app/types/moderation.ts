import { CommunityRole, CommunityMembershipStatus } from '@/app/types/communities';

export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'scam'
  | 'misleading_financial_advice'
  | 'other';

export interface CommunityModerationMember {
  id?: number;
  user_id: number;
  community_id: number;
  role: CommunityRole;
  status: CommunityMembershipStatus;
  joined_at: string;
  is_owner?: boolean;
  User?: { id: number; name: string };
}

export interface CommunityReport {
  id: number;
  community_id: number;
  reporter_user_id: number;
  target_type: 'post' | 'comment';
  target_id: number;
  reason: ReportReason;
  details: string | null;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  reporter?: { id: number; name: string };
  target: {
    id: number;
    title?: string;
    body?: string;
    author: string;
  } | null;
}

export interface CommunityModerationAction {
  id: number;
  community_id: number;
  target_type: string | null;
  target_id: number | null;
  action: string;
  reason: string | null;
  createdAt: string;
  actor?: { id: number; name: string } | null;
  subject?: { id: number; name: string } | null;
}
