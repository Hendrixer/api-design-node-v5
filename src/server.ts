import express from 'express';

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

// Export the app for use in other modules (like tests)
export { app }

// Default export for convenience
export default app;