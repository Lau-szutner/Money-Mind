// Archivo: src/data/categories.js

const categorySpendData = [
  'Supermercado',
  'Entretenimiento',
  'Salud',
  'Libros',
  'Deportes',
  'Tecnología',
  'Impuestos',
  'Comida',
];

const categoryIncomeData = ['Salario', 'Freelance', 'Bono'];

const categoryLabels = {
  Freelance: 'Trabajo independiente',
};

const getCategoryLabel = (category) => categoryLabels[category] || category;

export { categoryIncomeData, categorySpendData, getCategoryLabel };
