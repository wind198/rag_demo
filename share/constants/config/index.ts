import { APP_ENV_KEYS, DEFAULT_APP_ENVS } from 'share/constants/config/app';
import dotenv from 'dotenv';
import dotenvParseVariables from 'dotenv-parse-variables';
import { CustomStrategy } from '@nestjs/microservices';

const env = dotenv.config({});
if (env.error) {
  console.warn('env.error', env.error);
}

export const DEFAULT_CONFIG = {
  ...DEFAULT_APP_ENVS,
};

export const ENV_KEYS = [...APP_ENV_KEYS] as const;

export const getEnv = (
  key: (typeof ENV_KEYS)[number],
): string | number | boolean => {
  if (process.env[key] === undefined) {
    return DEFAULT_CONFIG[key];
  }
  const paredEnvValue = dotenvParseVariables({ [key]: process.env[key] });
  if (paredEnvValue[key] !== undefined) {
    return paredEnvValue[key] as string | number | boolean;
  }
  return process.env[key] || DEFAULT_CONFIG[key];
};

export const getStringEnv = (key: (typeof ENV_KEYS)[number]): string => {
  const value = getEnv(key);
  if (typeof value === 'string') {
    return value;
  }
  return String(value);
};

export const getNumberEnv = (key: (typeof ENV_KEYS)[number]): number => {
  const value = getEnv(key);
  if (typeof value === 'number') {
    return value;
  }
  return Number(value);
};

export const isDev = () => {
  const env = getEnv('NODE_ENV');
  return env === 'development';
};

export const isTest = () => {
  const env = getEnv('NODE_ENV');
  return env === 'test';
};

export const getLogLevel = () => {
  const defaultVal = isDev() ? 'debug' : 'log';
  const logLevel = process.env['WEB_API_LOG_LEVEL'] ?? defaultVal;
  return logLevel;
};

export const RABBITMQ_BASE_PROPS: CustomStrategy['options'] = {
  urls: [getStringEnv('RABBITMQ_URL')],
  queueOptions: {
    durable: true,
  },
};
console.log('Starting server with the following environment variables:');
console.table(env);
