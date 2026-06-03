import express from 'express';
import { createTransaction, deleteTransaction, getTransactionById, getTransactions, updateTransaction } from '../controllers/transaction.controller.js';
import {protect} from '../middleware/authentication.js';
import { validateCreateTransaction, validateObjectIdParam, validateUpdateTransaction } from '../middleware/validation.js';
const router = express.Router();

router.post('/', protect, validateCreateTransaction, createTransaction);
router.get('/', protect, getTransactions);
router.get('/:id', protect, validateObjectIdParam(), getTransactionById);
router.put('/:id', protect, validateObjectIdParam(), validateUpdateTransaction, updateTransaction);
router.delete('/:id', protect, validateObjectIdParam(), deleteTransaction);

export default router;
