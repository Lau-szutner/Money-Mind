export const isValidTransaction = ({ title, description, category, date, type, amount }) => {
  if (!title || !description || !category || !date || !type || amount === '' || amount === null || amount === undefined) {
    return 'Faltan campos requeridos';
  }
  if (!['income', 'expense'].includes(type)) {
    return 'El tipo debe ser income o expense';
  }
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return 'El monto debe ser mayor a 0';
  }
  if (Number.isNaN(Date.parse(date))) {
    return 'La fecha no es válida';
  }
  return null;
};
