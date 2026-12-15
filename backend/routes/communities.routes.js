// routes/communities.routes.js
import express from 'express';
import { authenticateToken } from '../middlewares/authenticateToken.js';
import {
  getAllCommunities,
  discoverCommunities,
  getCommunitiesByUser,
  getCommunityMembershipsByUser,
  createCommunity,
  updateCommunity,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
  getCommunityMembers,
  getCommunityBySlug,
  transferCommunityOwnership,
  getCommunityJoinRequests,
  reviewCommunityJoinRequest,
} from '../controllers/communities.controller.js';
import {
  getCommunityModerationHistory,
  getCommunityModerationMembers,
  getCommunityReports,
  reviewCommunityReport,
  updateCommunityMemberRole,
  updateCommunityMemberStatus,
} from '../controllers/communityModeration.controller.js';

const router = express.Router();

// Directorio público: solo devuelve metadatos de comunidades públicas.
router.get('/', getAllCommunities);
router.get('/discover', authenticateToken, discoverCommunities);

router.get('/byUser', authenticateToken, getCommunitiesByUser);
router.get('/memberships/me', authenticateToken, getCommunityMembershipsByUser);

router.post('/', authenticateToken, createCommunity);

router.get('/bySlug/:slug', authenticateToken, getCommunityBySlug);

router.put('/:id', authenticateToken, updateCommunity);

router.delete('/:id', authenticateToken, deleteCommunity);

router.put('/:id/owner', authenticateToken, transferCommunityOwnership);

router.get('/:id/requests', authenticateToken, getCommunityJoinRequests);
router.post('/:id/requests/:userId', authenticateToken, reviewCommunityJoinRequest);

router.get('/:id/moderation/members', authenticateToken, getCommunityModerationMembers);
router.get('/:id/moderation/actions', authenticateToken, getCommunityModerationHistory);
router.put('/:id/members/:userId/role', authenticateToken, updateCommunityMemberRole);
router.put('/:id/members/:userId/status', authenticateToken, updateCommunityMemberStatus);
router.get('/:id/reports', authenticateToken, getCommunityReports);
router.put('/:id/reports/:reportId', authenticateToken, reviewCommunityReport);

router.post('/:id/join', authenticateToken, joinCommunity);

router.delete('/:id/leave', authenticateToken, leaveCommunity);

router.get('/:id/members', authenticateToken, getCommunityMembers);

export default router;
