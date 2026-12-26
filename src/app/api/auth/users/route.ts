import { users } from "@/features/auth/server/users";

/** The sample users offered on the login page. */
export async function GET() {
  return Response.json(users);
}
