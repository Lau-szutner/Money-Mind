export const isCommunityOwner = (community, userId) =>
  Number(community?.owner_id) === Number(userId);

export const hasCommunityAccess = (community, userId, membershipStatus) =>
  isCommunityOwner(community, userId) || membershipStatus === 'active';

export const canModerateCommunity = (community, userId, membership) =>
  isCommunityOwner(community, userId) ||
  (membership?.status === 'active' &&
    ['admin', 'moderator'].includes(membership.role));

export const canManageCommunityRoles = (community, userId) =>
  isCommunityOwner(community, userId);

export const canModerateMember = (
  community,
  actorId,
  actorMembership,
  subjectMembership,
) => {
  if (!subjectMembership || isCommunityOwner(community, subjectMembership.user_id)) {
    return false;
  }
  if (isCommunityOwner(community, actorId)) return true;
  return (
    canModerateCommunity(community, actorId, actorMembership) &&
    subjectMembership.role === 'member'
  );
};
