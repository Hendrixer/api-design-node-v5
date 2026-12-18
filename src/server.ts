import express from 'express';
import authRoutes from './routes/authRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import habitRoutes from './routes/habitRoutes.ts'
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { isTest } from '../env.ts';
import { APIError, errorHandler } from './middleware/errorHandler.ts';

// Create Express application.
const app = express();

// Global Middleware.
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev', {
    skip: () => isTest(),
}));

// To test that error handler middleware works as expected.
// app.use((_, __, next) => {
//     next(new APIError('validation error', 'ValidationError', 400));
// });

app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'OK',
        timeStamp: new Date().toISOString(),
        service: 'Habit Tracker API',
     });

    //  res.send('<button>click</button>');
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);

// Error handler middleware.
app.use(errorHandler);

/**  DUPLICATE ROUTES **/

// 1st registered route will win.
app.post('/cake', (req, res) => {
    res.send('ok');
});

// // Dynamic path:
// app.get('/cake/:name', (req, res) => {
//     res.send(req.params.name);
// });

// // Dynamic path with multiple URL params.
// app.get('/pie/:name/:id', (req, res) => {
//     res.json(req.params);
// });

// Export the app for use in other modules (like tests)
export { app }

// Default export for convenience
export default app;