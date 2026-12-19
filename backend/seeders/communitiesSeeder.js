import { User, Community } from '../models/index.js';

export async function seedCommunities() {
  const rootUser = await User.findOne({ where: { email: 'root@gmail.com' } });
  const lautaroUser = await User.findOne({
    where: { email: 'lautaroszutner@gmail.com' },
  });
  const adminUser = await User.findOne({
    where: { email: 'admin@gmail.com' },
  });

  if (!rootUser || !lautaroUser || !adminUser) {
    throw new Error('No se encontraron todos los usuarios requeridos.');
  }

  const financeTopics = {
    investments: ['Inversiones', 'Acciones y bonos', 'Educación financiera'],
    savings: ['Ahorro', 'Presupuesto personal', 'Finanzas personales'],
    crypto: ['Criptomonedas', 'Inversiones', 'Finanzas personales'],
  };

  const [finanzas] = await Community.findOrCreate({
    where: { name: 'Inversiones y Bolsa' },
    defaults: {
      slug: 'inversiones-bolsa',
      description:
        'Discusión sobre el mercado de valores, dividendos y estrategias a largo plazo.',
      owner_id: rootUser.id,
      is_private: false,
      topics: financeTopics.investments,
    },
  });

  const [ahorro] = await Community.findOrCreate({
    where: { name: 'Ahorro Inteligente' },
    defaults: {
      slug: 'ahorro-inteligente',
      description:
        'Trucos y métodos para optimizar gastos y vivir mejor con menos.',
      owner_id: lautaroUser.id,
      is_private: false,
      topics: financeTopics.savings,
    },
  });

  const [cripto] = await Community.findOrCreate({
    where: { name: 'Cripto & Web3' },
    defaults: {
      slug: 'cripto-web3',
      description:
        'Bitcoin, Ethereum y el futuro de las finanzas descentralizadas.',
      owner_id: adminUser.id,
      is_private: false,
      topics: financeTopics.crypto,
    },
  });

  await Promise.all([
    finanzas.update({ topics: financeTopics.investments }),
    ahorro.update({ topics: financeTopics.savings }),
    cripto.update({ topics: financeTopics.crypto }),
  ]);

  console.log('✔ Comunidades financieras insertadas o actualizadas.');
  return { finanzas, ahorro, cripto };
}
