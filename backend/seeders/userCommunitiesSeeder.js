import { User, Community, UserCommunity } from '../models/index.js';

export async function seedUserCommunities() {
  const users = await User.findAll({
    where: {
      email: [
        'root@gmail.com',
        'lautaroszutner@gmail.com',
        'admin@gmail.com',
      ],
    },
  });
  const communities = await Community.findAll({
    where: {
      name: [
        'Inversiones y Bolsa',
        'Ahorro Inteligente',
        'Cripto & Web3',
      ],
    },
  });

  const userByEmail = new Map(users.map((user) => [user.email, user]));
  const communityByName = new Map(
    communities.map((community) => [community.name, community]),
  );
  const rootUser = userByEmail.get('root@gmail.com');
  const lautaroUser = userByEmail.get('lautaroszutner@gmail.com');
  const adminUser = userByEmail.get('admin@gmail.com');
  const investments = communityByName.get('Inversiones y Bolsa');
  const savings = communityByName.get('Ahorro Inteligente');
  const crypto = communityByName.get('Cripto & Web3');

  if (
    !rootUser ||
    !lautaroUser ||
    !adminUser ||
    !investments ||
    !savings ||
    !crypto
  ) {
    throw new Error(
      'No se encontraron todos los usuarios o comunidades para crear membresías.',
    );
  }

  const memberships = [
    [rootUser, investments, 'admin'],
    [rootUser, savings, 'member'],
    [lautaroUser, investments, 'moderator'],
    [lautaroUser, savings, 'admin'],
    [lautaroUser, crypto, 'member'],
    [adminUser, investments, 'member'],
    [adminUser, savings, 'member'],
    [adminUser, crypto, 'admin'],
  ];

  for (const [user, community, role] of memberships) {
    const [membership] = await UserCommunity.findOrCreate({
      where: { user_id: user.id, community_id: community.id },
      defaults: { role, status: 'active' },
    });
    await membership.update({ role, status: 'active' });
  }

  console.log('✔ Membresías de comunidades insertadas o actualizadas.');
}
