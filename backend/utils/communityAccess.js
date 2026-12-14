export const isCommunityOwner = (community, userId) =>
  Number(community?.owner_id) === Number(userId);

export const hasCommunityAccess = (community, userId, membershipStatus) =>
  isCommunityOwner(community, userId) || membershipStatus === 'active';
