import { Router } from 'express';
import { validateBody, validateParams } from '../middleware/validation.ts';
import { record, z } from 'zod';
import { authenticateToken } from '../middleware/auth.ts';
import { createHabit, deleteHabit, getUserHabit, getUserHabits, updateHabit } from '../controllers/habitcontroller.ts';

const createHabitSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    frequency: z.string(),
    targetCount: z.number(),
    tagIds: z.array(z.string()).optional()
});

const updateHabitSchema = z.object({
    name: z.string(),
    description: z.string(),
    frequency: z.string(),
    targetCount: z.number(),
    isActive: z.boolean(),
    tagIds: z.array(z.string()),
}).partial()


const completeParamsSchema = z.object({
    id: z.string(),
});

const router = Router();

router.use(authenticateToken);

router.get('/', getUserHabits);

router.get('/:id', getUserHabit);

router.post('/', validateBody(createHabitSchema), createHabit);

router.patch('/:id', validateBody(updateHabitSchema), updateHabit);

router.delete('/:id', deleteHabit);

router.post('/:id/complete', (req, res) => {
    res.json({ message: 'completed habit' });
});

export default router;