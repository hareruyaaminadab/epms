import { seedAdmin } from './utils/seedAdmin.js';

export async function bootstrap() {
  const username = process.env.BOOTSTRAP_USERNAME;
  const password = process.env.BOOTSTRAP_PASSWORD;

  if (!username || !password) return;

  await seedAdmin({ username, password });
}

