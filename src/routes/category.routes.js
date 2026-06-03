import express from 'express';
import { createCategory, deleteCategory, getCategories, getCategoryById, updateCategory } from '../controllers/category.controller.js';
import { protect } from '../middleware/authentication.js';
import { validateCreateCategory, validateObjectIdParam, validateUpdateCategory } from '../middleware/validation.js';
const router = express.Router();

router.post('/', protect, validateCreateCategory, createCategory);
router.get('/', protect, getCategories);
router.get('/:id', protect, validateObjectIdParam(), getCategoryById);
router.put('/:id', protect, validateObjectIdParam(), validateUpdateCategory, updateCategory);
router.delete('/:id', protect, validateObjectIdParam(), deleteCategory);

export default router;
