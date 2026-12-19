import { Goal, GoalContribution } from '../models/index.js';

const positiveAmount = (value) => Number.isFinite(Number(value)) && Number(value) > 0;

export const getGoals = async (req, res) => {
  try {
    const goals = await Goal.findAll({
      where: { fk_user_id: req.userId },
      include: [{ model: GoalContribution, as: 'contributions', attributes: ['id', 'amount', 'date'] }],
      order: [['created_at', 'DESC']],
    });
    const response = goals.map((goal) => {
      const data = goal.toJSON();
      data.saved_amount =
        Number(data.saved_amount) +
        data.contributions.reduce((sum, contribution) => sum + Number(contribution.amount), 0);
      return data;
    });
    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las metas', message: error.message });
  }
};

export const createGoal = async (req, res) => {
  const { title, targetAmount, targetDate } = req.body;
  if (!title?.trim() || !positiveAmount(targetAmount)) {
    return res.status(400).json({ error: 'Título y monto objetivo válido son requeridos' });
  }

  try {
    const goal = await Goal.create({
      fk_user_id: req.userId,
      title: title.trim(),
      target_amount: targetAmount,
      saved_amount: 0,
      target_date: targetDate || null,
    });
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la meta', message: error.message });
  }
};

export const createGoalContribution = async (req, res) => {
  const { amount, date } = req.body;
  if (!positiveAmount(amount)) {
    return res.status(400).json({ error: 'El aporte debe ser mayor a 0' });
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
    return res.status(400).json({ error: 'La fecha del aporte no es válida' });
  }

  try {
    const goal = await Goal.findOne({
      where: { id: req.params.id, fk_user_id: req.userId },
    });
    if (!goal) return res.status(404).json({ error: 'Meta no encontrada' });

    const contribution = await GoalContribution.create({
      fk_goal_id: goal.id,
      fk_user_id: req.userId,
      amount,
      date,
    });
    res.status(201).json(contribution);
  } catch (error) {
    res.status(500).json({ error: 'Error al registrar el aporte', message: error.message });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ where: { id: req.params.id, fk_user_id: req.userId } });
    if (!goal) return res.status(404).json({ error: 'Meta no encontrada' });

    const { title, targetAmount, targetDate } = req.body;
    if (targetAmount !== undefined && !positiveAmount(targetAmount)) {
      return res.status(400).json({ error: 'El monto objetivo debe ser mayor a 0' });
    }
    await goal.update({
      title: title?.trim() || goal.title,
      target_amount: targetAmount ?? goal.target_amount,
      target_date: targetDate !== undefined ? targetDate || null : goal.target_date,
    });
    res.status(200).json(goal);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la meta', message: error.message });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const deleted = await Goal.destroy({ where: { id: req.params.id, fk_user_id: req.userId } });
    if (!deleted) return res.status(404).json({ error: 'Meta no encontrada' });
    res.status(200).json({ message: 'Meta eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la meta', message: error.message });
  }
};

