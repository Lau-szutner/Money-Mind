import express from 'express';
import { getEconomicEvents } from '../controllers/economicCalendar.controller.js';

const router = express.Router();

router.get('/', getEconomicEvents);

export default router;
