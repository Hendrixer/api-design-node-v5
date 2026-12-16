import type { Response } from "express";
import { and, eq, desc } from 'drizzle-orm';
import type { AuthenticatedRequest } from "../middleware/auth.ts";
import { db } from '../db/connection.ts';
import { users } from '../db/schema.ts';


export async function getUsers(req: AuthenticatedRequest, res: Response) {
    try {
        /**  No need to check the req.user.id since the authenticateToken middleware runs before this handler, 
         * so we are guaranteed to be an authenticated user if we get to this point.
        **/
        const fetchedUsers = await db.query.users.findMany({
            orderBy: [desc(users.createdAt)],
        });

        res.json({
            users: fetchedUsers,
        });
    } catch(err) {
        console.error('Get users error', err);
        res.status(500).json({ error:'Failed to fetch users' });
    }
}

export async function getUser(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;

        /**  No need to check the req.user.id since the authenticateToken middleware runs before this handler, 
          *  so the user is guaranteed to be authenticated if we get to this point.
        **/
        const user = await db.query.users.findFirst({
            where: eq(users.id, id),
        });

        if (!user) {
            res.status(404).json({ message: 'No user found' });
        }

        res.json({
            user,
        });
    } catch(err) {
        console.error('Get user error', err);
        res.status(500).json({ error:'Failed to fetch user' });
    }
}

export async function updateUser(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        const { body: userUpdates, user: authenticatedUser } = req;

        const [updatedUser] = await db.update(users).set({
            ...userUpdates,
            updatedAt: new Date(),
        }).where(and(
            eq(users.id, id),
            // TODO: Update to not need the non-null assertion.
            eq(users.id, authenticatedUser!.id),
        )).returning();

        if (!updatedUser) {
            res.status(401).end();
        } 

        res.json({ 
            message: 'User was updated',
            user: updatedUser,
        });

    } catch(err) {
        console.error('Update user error', err);
        res.status(500).json({ error:'Failed to update user' });
    }

}