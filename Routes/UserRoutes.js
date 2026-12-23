import { Router } from 'express';
import auth from '../Middlewares/Auth.js';
import { getMe } from '../Controllers/UserController.js';

const router = Router();
router.get('/me', auth, getMe);

export default router;