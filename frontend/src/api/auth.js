import { api } from './client';

export async function register(username, password) {
  return api.post('/auth/register', { username, password });
}