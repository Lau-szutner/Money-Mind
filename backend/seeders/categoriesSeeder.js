import { Category } from '../models/index.js';

export async function seedCategories() {
  const titles = [
    'Salario',
    'Supermercado',
    'Entretenimiento',
    'Freelance',
    'Salud',
    'Libros',
    'Deportes',
    'Tecnología',
    'Impuestos',
    'Comida',
    'Bono',
  ];

  for (const title of titles) {
    await Category.findOrCreate({
      where: { title },
      defaults: { title },
    });
  }

  console.log('✔ Categorías insertadas o ya existentes.');
}
