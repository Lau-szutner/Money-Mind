import { Op } from 'sequelize';
import { EconomicCalendar } from '../models/index.js';

export const getEconomicEvents = async (req, res) => {
  try {
    const now = new Date();
    const year = Number(req.query.year) || now.getFullYear();
    const month = Number(req.query.month) || now.getMonth() + 1;

    if (month < 1 || month > 12 || year < 2000 || year > 2100) {
      return res.status(400).json({ error: 'Mes o año inválido' });
    }

    const paddedMonth = String(month).padStart(2, '0');
    const lastDay = new Date(year, month, 0).getDate();
    const startDate = `${year}-${paddedMonth}-01`;
    const endDate = `${year}-${paddedMonth}-${String(lastDay).padStart(2, '0')}`;

    const events = await EconomicCalendar.findAll({
      where: {
        event_date: {
          [Op.between]: [startDate, endDate],
        },
      },
      order: [
        ['event_date', 'ASC'],
        ['event_time', 'ASC'],
      ],
    });

    return res.status(200).json({ events });
  } catch (error) {
    console.error('Error al obtener eventos económicos:', error);
    return res
      .status(500)
      .json({ error: 'No se pudieron obtener los eventos económicos' });
  }
};
