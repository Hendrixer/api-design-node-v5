import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.ts';
import { getUser, getUsers, updateUser } from '../controllers/userController.ts';
import { validateBody } from '../middleware/validation.ts';

const updateUserSchema = z.strictObject({
    email: z.email(),
    username: z.string().min(1),
    firstName: z.string().min(1).nullable(),
    lastName: z.string().min(1).nullable(),
});

const router = Router();

router.use(authenticateToken);

router.get('/', getUsers);

router.get('/:id', getUser);

router.put('/:id', validateBody(updateUserSchema), updateUser);

router.delete('/:id', (req, res) => {
    res.status(204).json({ message: 'user deleted' });
});

export default router;