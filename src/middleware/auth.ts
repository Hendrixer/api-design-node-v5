import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from '../utils/jwt.ts';

export interface AuthenticatedRequest extends Request {
    user?: JwtPayload;
};

export interface AuthenticatedRequestWithUser extends Request {
    user: JwtPayload;
};

export async function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'Bad Request' });
        }

        const payload = await verifyToken(token);
        req.user = payload;
        next();
    } catch(err) {
        return res.status(403).json({ error: 'Forbidden' })
    }
}