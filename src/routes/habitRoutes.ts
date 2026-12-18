import { Router } from 'express';
import { validateBody, validateParams } from '../middleware/validation.ts';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.ts';
import { completeHabit, createHabit, deleteHabit, getUserHabitById, getUserHabits, updateHabit } from '../controllers/habitcontroller.ts';
import { FREQUENCY } from '../db/schema.ts';

const createHabitSchema = z.strictObject({
    name: z.string().min(1, 'Habit name is required').max(100, 'Name too long'),
    description: z.string().optional(),
    frequency: z.enum(FREQUENCY, {
        error: 'Frequency must be dauly, weekly, or monthly',
    }),
    targetCount: z.int().positive().optional(),
    tagIds: z.array(z.uuid()).optional(),
});

const updateHabitSchema = createHabitSchema.partial()
// const updateHabitSchema = z.strictObject({
//     name: z.string().min(1).max(100),
//     description: z.string(),
//     frequency: z.enum(FREQUENCY),
//     targetCount: z.int().positive(),
//     isActive: z.boolean(),
//     tagIds: z.array(z.uuid()),
// }).partial();

const uuidSchema = z.strictObject({
    id: z.uuid('Invalid habit ID format'),
});

const completeHabitSchema = z.strictObject({
    note: z.string().optional(),
});

const router = Router();

router.use(authenticateToken);

router.get('/', getUserHabits);

router.get('/:id', validateParams(uuidSchema), getUserHabitById);

router.post('/', validateBody(createHabitSchema), createHabit);

router.patch('/:id', validateParams(uuidSchema), validateBody(updateHabitSchema), updateHabit);

router.delete('/:id', validateParams(uuidSchema), deleteHabit);

router.post('/:id/complete', validateParams(uuidSchema), validateBody(completeHabitSchema), completeHabit);

export default router;