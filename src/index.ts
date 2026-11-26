import { app } from './server.ts';

const PORT = 3000 as const;

app.listen(PORT, () => {
    console.log(`server running on port: ${PORT}`);
});