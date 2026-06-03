import express from 'express';
import { createSavingGoal, getSavingGoals,getSavingGoalById,updateSavingGoal,deleteSavingGoal } from '../controllers/savinggoals.controller.js';
import { protect } from '../middleware/authentication.js';
import { validateCreateSavingGoal, validateObjectIdParam, validateUpdateSavingGoal } from '../middleware/validation.js';
const router = express.Router();

router.post('/', protect, validateCreateSavingGoal, createSavingGoal);
router.get('/', protect, getSavingGoals);
router.get('/:id', protect, validateObjectIdParam(), getSavingGoalById);
router.put('/:id', protect, validateObjectIdParam(), validateUpdateSavingGoal, updateSavingGoal);
router.delete('/:id', protect, validateObjectIdParam(), deleteSavingGoal);   

export default router;
