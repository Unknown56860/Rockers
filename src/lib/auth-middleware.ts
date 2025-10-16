import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getUserFromSession() {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return null;
  }
  
  return {
    id: (session.user as any).id,
    email: session.user.email,
    name: session.user.name
  };
}

export async function requireAuth() {
  const user = await getUserFromSession();
  
  if (!user) {
    throw new Error("Authentication required");
  }
  
  return user;
}