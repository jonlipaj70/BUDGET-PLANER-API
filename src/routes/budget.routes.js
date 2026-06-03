import express from 'express';
import {protect} from '../middleware/authentication.js';
import { createBudget, getBudgets , getBudgetById, updateBudget, deleteBudget } from '../controllers/budget.controller.js';
import { validateCreateBudget, validateObjectIdParam, validateUpdateBudget } from '../middleware/validation.js';

const router = express.Router();

router.post('/', protect, validateCreateBudget, createBudget);
router.get('/', protect, getBudgets);
router.get('/:id', protect, validateObjectIdParam(), getBudgetById);
router.put('/:id', protect, validateObjectIdParam(), validateUpdateBudget, updateBudget);
router.delete('/:id', protect, validateObjectIdParam(), deleteBudget);

export default router;
