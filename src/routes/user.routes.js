import express from 'express';
import { registerUser, loginUser, getMe, updateMe } from '../controllers/user.controller.js';
import { protect} from '../middleware/authentication.js';
import { validateLoginUser, validateRegisterUser, validateUpdateProfile } from '../middleware/validation.js';

const router = express.Router();

router.post('/register', validateRegisterUser, registerUser);
router.post('/login', validateLoginUser, loginUser);
router.get('/me', protect, getMe);
router.put('/me', protect, validateUpdateProfile, updateMe);

export default router;
