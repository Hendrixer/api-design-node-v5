import type { NextFunction, Request, Response } from 'express';
import { env } from '../../env.ts';

export class APIError extends Error {
    message: string;
    status: number;
    name: string;
    constructor(message: string, name: string, status: number) {
        super();
        this.message = message;
        this.name = name;
        this.status = status;
    }
}

export async function errorHandler(err: APIError, req: Request, res: Response, next: NextFunction) {
    console.log(err.stack); // Log error stack for dev.

    let status = err.status || 500;
    let message = err.message || 'Internal Server Error';

    // if (err.name === 'ValidationError') {
    //     status = 400;
    //     message = 'Validation Error';
    // }

    // if (err.name === 'UnauthorizedError') {
    //     status = 401;
    //     message = 'unauthorized';
    // }

    return res.status(status).json({ 
        error: message, 
        ...(env.APP_STAGE === "dev" ? {
            stack: err.stack,
            details: err.message,
        } : {}),
    });
}