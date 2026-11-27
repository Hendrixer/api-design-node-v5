import { env as loadEnv } from 'custom-env';
import { z } from 'zod';

process.env.APP_STAGE = process.env.APP_STAGE || 'dev';

const isProduction = process.env.APP_STAGE === 'production'
const isDevelopment = process.env.APP_STAGE === 'dev'
const isTesting = process.env.APP_STAGE === 'test'

if (isDevelopment) {
  // loads env vars from the local .env file.
  loadEnv();
} else if (isTesting) {
  loadEnv('test');
}

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  APP_STAGE: z
    .enum(['dev', 'test', 'production'])
    .default('dev'),
  PORT: z.coerce.number().positive().default(3000),
  DATABASE_URL: z.string().startsWith('postgresql://'),
  JWT_SECRET: z.string().min(32, 'Must be 32 chars long'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().min(10).max(20).default(12),
});

export type Env = z.infer<typeof envSchema>;
let env: Env 

try {
  env = envSchema.parse(process.env);
} catch(err) {
  if (err instanceof z.ZodError) {
    console.log('Invalid en var');
    console.error(JSON.stringify(err.flatten().fieldErrors, null, 2));

    err.issues.forEach(error => {
      const path = error.path.join('.');
      console.log(`${path}: ${error.message}`);
    });

    process.exit(1);
  }

  throw err;
}

export const isProd = () => env.APP_STAGE === "production";
export const isDev = () => env.APP_STAGE === "dev";
export const isTest = () => env.APP_STAGE === "test";

export { env };
export default env;
