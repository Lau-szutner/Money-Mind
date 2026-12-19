import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidTransaction } from '../utils/walletValidation.js';

test('acepta una transacción válida', () => {
  assert.equal(isValidTransaction({
    title: 'Supermercado',
    description: 'Compra mensual',
    category: 'Supermercado',
    date: '2026-11-19',
    type: 'expense',
    amount: 12500,
  }), null);
});

test('rechaza montos negativos o cero', () => {
  const base = {
    title: 'Ingreso',
    description: 'Sueldo',
    category: 'Salario',
    date: '2026-11-19',
    type: 'income',
  };
  assert.equal(isValidTransaction({ ...base, amount: 0 }), 'El monto debe ser mayor a 0');
  assert.equal(isValidTransaction({ ...base, amount: -100 }), 'El monto debe ser mayor a 0');
});

test('rechaza tipos y fechas inválidos', () => {
  const base = {
    title: 'Prueba',
    description: 'Prueba',
    category: 'Otro',
    date: 'fecha-invalida',
    type: 'otro',
    amount: 100,
  };
  assert.equal(isValidTransaction(base), 'El tipo debe ser income o expense');
  assert.equal(isValidTransaction({ ...base, type: 'expense' }), 'La fecha no es válida');
});
