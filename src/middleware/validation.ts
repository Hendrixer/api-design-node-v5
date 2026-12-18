import type { Request, Response, NextFunction} from 'express';
import { type ZodSchema, ZodError } from 'zod';

// Validate request body.
export function validateBody(schema: ZodSchema, ) {
    return function(req: Request, res: Response, next: NextFunction) {
        try {
            const validatedData = schema.parse(req.body);
            req.body = validatedData;
            next();
        } catch(err) {
            if (err instanceof ZodError) {
                return res.status(400)
                    .json({ error: 'Validation failed', details: err.issues
                        .map(error => ({
                    field: error. path.join('.'),
                    message: error.message,
                }))});
            }
            // TODO: Update to pass an instance of APIError here.
            next(err);
        }
    }
}

// Validate parametized URL's params portion.
export function validateParams(schema: ZodSchema, ) {
    return function(req: Request, res: Response, next: NextFunction) {
        try {
            schema.parse(req.params);
            next();
        } catch(err) {
            if (err instanceof ZodError) {
                return res.status(400)
                    .json({ error: 'Invalid Params', details: err.issues
                        .map(error => ({
                    field: error. path.join('.'),
                    message: error.message,
                }))});
            }
            // TODO: Update to pass an instance of APIError here.
            next(err);
        }
    }
}

// Validate query string params.
export function validateQuery(schema: ZodSchema, ) {
    return function(req: Request, res: Response, next: NextFunction) {
        try {
            schema.parse(req.query);
            next();
        } catch(err) {
            if (err instanceof ZodError) {
                return res.status(400)
                    .json({ error: 'Invalid Query Params', details: err.issues
                        .map(error => ({
                    field: error. path.join('.'),
                    message: error.message,
                }))});
            }
            // TODO: Update to pass an instance of APIError here.
            next(err);
        }
    }
}

