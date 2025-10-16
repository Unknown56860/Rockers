import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { db } from "@/lib/db";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          // First, try to find existing user
          let user = await db.user.findUnique({
            where: {
              email: credentials.email
            }
          });

          // If user doesn't exist, create a new one (for demo purposes)
          if (!user) {
            user = await db.user.create({
              data: {
                email: credentials.email,
                name: credentials.email.split('@')[0],
              }
            });
          }

          // In a real app, you would validate the password properly
          // For demo purposes, we'll just return the user
          return {
            id: user.id,
            email: user.email,
            name: user.name
          };
        } catch (error) {
          console.error('Authorization error:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async session({ session, token }) {
      if (token?.sub && session.user) {
        (session.user as any).id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    }
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
  },
  secret: process.env.NEXTAUTH_SECRET || "fallback_secret_for_development",
};

export const getServerSession = async (req: any, res: any, authOptions: any) => {
  return await NextAuth(req, res, authOptions);
};

export const handler = NextAuth(authOptions);
export default handler;