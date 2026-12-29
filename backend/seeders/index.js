import { sequelize } from '../models/index.js';
import { seedUsers } from './usersSeeder.js';
import { seedCategories } from './categoriesSeeder.js';
import { seedCommunities } from './communitiesSeeder.js';
import { seedUserCommunities } from './userCommunitiesSeeder.js';
import { seedPosts } from './postsSeeder.js';
import { seedComments } from './commentsSeeder.js';
import { seedTransactions } from './transactionsSeeder.js';
import { seedRealisticTransactions } from './monthRealisticTransactionsSeeder.js';
import { seedCourses } from './coursesSeeder.js';
import { seedEconomicCalendar } from './economicCalendarSeeder.js';

const seedSteps = [
  ['usuarios', seedUsers],
  ['categorías', seedCategories],
  ['comunidades', seedCommunities],
  ['membresías', seedUserCommunities],
  ['publicaciones', seedPosts],
  ['comentarios de prueba', seedComments],
  ['transacciones', seedTransactions],
  ['transacciones realistas', seedRealisticTransactions],
  ['cursos', seedCourses],
  ['calendario económico', seedEconomicCalendar],
];

try {
  for (const [name, seed] of seedSteps) {
    console.log(`\n→ Cargando ${name}...`);
    await seed();
  }
  console.log('\n✔ Todos los seeds finalizaron correctamente.');
} catch (error) {
  console.error('\n❌ Falló el seed unificado:', error);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
