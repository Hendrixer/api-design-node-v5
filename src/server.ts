import express from 'express';
import authRoutes from './routes/authRoutes.ts';
import userRoutes from './routes/userRoutes.ts';
import habitRoutes from './routes/habitRoutes.ts'

// Create Express application.
const app = express();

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