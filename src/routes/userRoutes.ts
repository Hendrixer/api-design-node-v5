import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.ts';
import { deleteUser, getUser, getUsers, updateUser } from '../controllers/userController.ts';
import { validateBody, validateParams } from '../middleware/validation.ts';

const updateUserSchema = z.strictObject({
    email: z.email(),
    username: z.string().min(1, 'Username is required').max(50, 'Username too long'),
    firstName: z.string().min(1, 'First name must be atleast 1 character long').nullable(),
    lastName: z.string().min(1, 'Last name must be atleast 1 character long').nullable(),
});

const uuidSchema = z.strictObject({
    id: z.uuid('Invalid user ID format'),
});

const router = Router();

router.use(authenticateToken);

router.get('/', getUsers);

router.get('/:id', validateParams(uuidSchema), getUser);

router.put('/:id', validateParams(uuidSchema), validateBody(updateUserSchema), updateUser);

router.delete('/:id', validateParams(uuidSchema), deleteUser);

export default router;