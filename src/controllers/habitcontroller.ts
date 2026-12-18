import type { Response } from 'express';
import type { AuthenticatedRequest, AuthenticatedRequestWithUser } from '../middleware/auth.ts';
import { db } from '../db/connection.ts';
import { type Tag, habits, entries, habitTags, tags, type HabitTag, users } from '../db/schema.ts';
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

export async function getUserHabits(req: AuthenticatedRequest, res: Response) {
    try {
        const userHabitsWithTags = await db.query.habits.findMany({
            // TODO: Remove non null assertion and improve types to reflect that the request is guaranteed to have the user object at this point.
            where: eq(habits.userId, req.user!.id),
            with: {
                habitTags: {
                    with: {
                        tag: true,
                    }
                }
            },
            orderBy: [desc(habits.createdAt)],
        })

        // Transform the data for response.
        const habitsWithTags = userHabitsWithTags.map(habit => ({
            ...habit,
            tag: habit.habitTags.map(ht => ht.tag),
            // If you mark a field for a JSON response as undefined, it gets removed from the JSON response when sent over the wire.
            habitTags: undefined,
        }));

        res.json({
            habits: habitsWithTags,
        });

    } catch(err) {
        console.error('Get habits error', err);
        res.status(500).json({ error:'Failed to fetch habits' });
    }

}

export async function getUserHabitById(req: AuthenticatedRequest, res: Response) {
    try {
        const { id }= req.params;
        const habit = await db.query.habits.findFirst({
            // TODO: Remove non null assertion and improve types to reflect that the request is guaranteed to have the user object at this point.
            where: and(eq(habits.userId, req.user!.id), eq(habits.id, id)),
            with: {
                habitTags: {
                    with: {
                        tag: true,
                    }
                },
                entries: {
                    orderBy: [desc(entries.completionDate)],
                    limit: 10 // Recent entries only
                }
            },
        });

        if (!habit) {
            return res.status(404).json({ error: 'No habit found' });
        }

        // Transform the data for response.
          const habitWithTags = {
            ...habit,
            tags: habit.habitTags.map((habitTag) =>  habitTag.tag),
            habitTags: undefined,
          };

        res.json({
            habit: habitWithTags,
        });

    } catch(err) {
        console.error('Get habit error', err);
        res.status(500).json({ error:'Failed to fetch habit' });
    }
}

export async function updateHabit(req: AuthenticatedRequest, res: Response) {
    try {
        const { id }= req.params;
        const { tagIds, ...updates } = req.body;
        
        const result = await db.transaction(async function(tx) {
            // TODO: Refine since user is guaranteed to be here because of the validateToken middleware.
            if (!req.user) return;
            const [updatedHabit] = await tx.update(habits).set({
                ...updates,
                updatedAt: new Date(),
            }).where(and(
                eq(habits.id, id), 
                eq(habits.userId, req.user.id),
            ))
            .returning();

            if (!updatedHabit) {
                throw new Error('Habit not found');
            }

            if (tagIds) {
                await tx.delete(habitTags).where(eq(habitTags.habitId, id));

                if (tagIds.length > 0) {
                    const habitTagValues = tagIds.map(function (tagId: Tag['id']) {
                        return {
                            habitId: id,
                            tagId,
                        };
                    });

                    await tx.insert(habitTags).values(habitTagValues);
                }
            }

            return updatedHabit;
        });

        res.json({
            message: 'Habit was updated',
            habit: result,
        });
    } catch(err) {
        if (err instanceof Error && err.message === 'Habit not found') {
            return res.status(404).json({ error: 'Habit not found' });
        }
        console.error('Update habit error', err);
        res.status(500).json({ error: 'Failed to update habit' });
    }
}

export async function deleteHabit(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        
        const [deletedHabit] = await db.delete(habits)
        .where(and(
            eq(habits.id, id), 
            // TODO: Remove non null assertion and improve types to reflect that the request is guaranteed to have the user object at this point.
            eq(habits.userId, req.user!.id),
        )).returning();

        if (!deletedHabit) {
            return res.status(404).json({ error: 'Habit not found', });
        }

        res.status(204).json({ message: 'Habit deleted successfully', });
    } catch(err) {
        console.error('Delete habit error', err);
        res.status(500).json({ error: 'Failed to delete habit' });
    }
}

export async function completeHabit(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        const { note } = req.body;

        const [habit] = await db.select().from(habits)
            .where(and(
                eq(habits.id, id), 
                // TODO: Remove non null assertion and improve types to reflect that the request is guaranteed to have the user object at this point.
                eq(users.id, req.user!.id),
            ),
        ); 
        
        if (!habit) {
            res.status(404).json({ error: 'Habit not found', });
        }

        // Check if habit is active
        if (!habit.isActive) {
            res.status(400).json({ error: 'Cannot complete an inactive habit', });
        }

        // Create new completion entry
        const [newEntry] = await db.insert(entries).values({
            habitId: id,
            completionDate: new Date(),
            note,
        }).returning();

        res.status(201).json({ 
            message: 'Habit completed successfully', 
            entry: newEntry, 
        });
    } catch(err) {
        console.error('Complete habit error', err);
        res.status(500).json({ error: 'Failed to complete habit', });

    }
}