export const serializeDiscoverableCommunity = (community) => {
  const data =
    typeof community.toJSON === 'function' ? community.toJSON() : community;
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    topics: Array.isArray(data.topics) ? data.topics : [],
    image_url: data.image_url,
    is_private: false,
    createdAt: data.createdAt,
    memberCount: Number(data.memberCount) || 0,
    postCount: Number(data.postCount) || 0,
    lastPostAt: data.lastPostAt ?? null,
    membershipStatus: data.membershipStatus ?? null,
  };
};

export const serializePrivateCommunityPreview = (community, membershipStatus) => ({
  id: community.id,
  name: community.name,
  slug: community.slug,
  is_private: true,
  membershipStatus: membershipStatus ?? null,
  membershipRole: null,
});
