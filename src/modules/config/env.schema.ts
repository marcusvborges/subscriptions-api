import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),

  DB_HOST: z.string(),
  DB_PORT: z.coerce.number(),
  DB_USERNAME: z.string(),
  DB_PASSWORD: z.string(),
  DB_NAME: z.string(),

  JWT_SECRET: z.string().min(1),
  JWT_ACCESS_EXPIRATION: z.coerce.number().positive(),
  JWT_REFRESH_EXPIRATION: z.coerce.number().positive(),

  REDIS_URL: z.string().min(1),

  RABBITMQ_URL: z.string().min(1),
  RABBITMQ_EXCHANGE: z.string().min(1),
  RABBITMQ_AUDIT_QUEUE: z.string().min(1),
});

type RawEnv = z.infer<typeof envSchema>;
export type EnvSchema = { [K in keyof RawEnv]-?: RawEnv[K] };
