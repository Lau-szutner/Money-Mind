export const serializeCommunityMember = (membership) => {
  const data = membership.toJSON();

  return {
    ...data,
    User: {
      id: data.User.id,
      name: data.User.name,
    },
  };
};
