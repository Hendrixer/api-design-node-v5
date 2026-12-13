import type { Response } from "express";
import { desc } from 'drizzle-orm';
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