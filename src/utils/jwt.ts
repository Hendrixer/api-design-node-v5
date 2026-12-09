import { jwtVerify, SignJWT } from 'jose';
import { createSecretKey } from 'node:crypto';
import { env } from '../../env.ts';

export interface JwtPayload {
    id: string;
    email: string;
    username: string;
};

export function generateToken(payload: JwtPayload) {
    const secret = env.JWT_SECRET;
    const secretKey = createSecretKey(secret, 'utf-8');

    return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256', })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN || '7d')
    .sign(secretKey)
}

export async function verifyToken(token: string): Promise<JwtPayload> {
    const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8');
    const { payload } = await jwtVerify(token, secretKey);

    return payload;
}