import { MAX_NAME } from "../session";

export type User = { name: string; email: string; role: string };

/** Made-up people for the demo. There are no passwords, because any password works. */
export const users: User[] = [
  { name: "Asha Demo", email: "asha@example.com", role: "Admin" },
  { name: "Ravi Demo", email: "ravi@example.com", role: "Editor" },
  { name: "Meera Demo", email: "meera@example.com", role: "Viewer" },
];

/** Finds a sample user by email. Anyone else is welcome as a guest, under whatever name they typed. */
export function findUser(login: string): User | null {
  const text = login.trim().slice(0, MAX_NAME);
  if (!text) return null;
  return users.find(({ email }) => email === text.toLowerCase()) ?? { name: text, email: text.includes("@") ? text : "", role: "Guest" };
}
