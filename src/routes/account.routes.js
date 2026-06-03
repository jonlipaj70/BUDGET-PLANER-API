import express from 'express'; 
import { createAccount,getAccounts,getAccountById,updateAccount,deleteAccount } from '../controllers/account.controller.js';
import { protect } from '../middleware/authentication.js';
import { validateCreateAccount, validateObjectIdParam, validateUpdateAccount } from '../middleware/validation.js';

const router = express.Router();
router.post('/', protect, validateCreateAccount, createAccount);   
router.get('/', protect, getAccounts);
router.get('/:id', protect, validateObjectIdParam(), getAccountById);
router.put('/:id', protect, validateObjectIdParam(), validateUpdateAccount, updateAccount);
router.delete('/:id', protect, validateObjectIdParam(), deleteAccount);

export default router;
