import express from 'express';
import {
  getStockBySymbol,
  getStocksBySymbols,
} from '../controllers/stocks.controller.js';

const router = express.Router();

router.get('/', getStocksBySymbols);
router.get('/:symbol', getStockBySymbol);

export default router;
