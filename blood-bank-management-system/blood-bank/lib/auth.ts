// lib/auth.ts
export const USERS = [
  { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
  { username: 'staff', password: 'staff123', role: 'staff', name: 'Staff Member' },
];

export function validateUser(username: string, password: string) {
  return USERS.find(u => u.username === username && u.password === password) ?? null;
}
