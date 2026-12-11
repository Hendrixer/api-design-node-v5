import type { Response } from 'express';
import type { AuthenticatedRequest, AuthenticatedRequestWithUser } from '../middleware/auth.ts';
import { db } from '../db/connection.ts';
import { type Tag, habits, entries, habitTags, tags } from '../db/schema.ts';
import { eq, and, desc, inArray } from 'drizzle-orm';

export async function createHabit(req: AuthenticatedRequest, res: Response) {
    try {
        const { name, description, frequency, targetCount, tagIds } = req.body;

        
        const result = await db.transaction(async function(tx) {
            // TODO - handle this better, since we are guaranteed to have the user on the request at this point because we run the authenticateToken middleware 
            // for this route at the router level.
            if (!req.user) return;
            
            const [newHabit] = await tx.insert(habits).values({
                userId: req.user.id,
                name,
                description,
                frequency,
                targetCount,
            }).returning();

            if (tagIds && tagIds.length > 0) {
                const habitTagValues = tagIds.map(
                    (tagId: Tag['id']) => ({
                    habitId: newHabit.id,
                    tagId,
                }));

                await tx.insert(habitTags).values(habitTagValues);
            }

            return newHabit;
        });

        res.status(201).json({ 
            message: 'Habit created', 
            habit: result 
        });
    } catch(err) {
        console.error('Create habit error', err);
        res.status(500).json({ error: 'Failed to create habit' });
    }
}