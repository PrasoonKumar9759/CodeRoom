import express from 'express'
import { protect } from '../middleware/auth.middleware.js';
import { register,login,logout,getCurrentUser } from '../controllers/auth.controller.js';
const router=express.Router();

router.post('/register',register);
router.post('/login',login);
router.get('/me',protect,getCurrentUser);
router.post('/logout',logout);

export default router;