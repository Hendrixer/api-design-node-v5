import { app } from './server.ts';
import { env } from '../env.ts';

const { PORT } = env;

app.listen(PORT, () => {
    console.log(`server running on port: ${PORT}`);
});