import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account && profile) {
        const existingUser = await prisma.user.findUnique({
          where: { email: profile.email! },
          include: { member: true },
        });

        if (existingUser) {
          token.sub = existingUser.id;
          token.username = existingUser.username as string | null;
          token.isPlatformAdmin = existingUser.isPlatformAdmin as boolean;
        }
      }

      if (token.sub) {
        const user = await prisma.user.findUnique({
          where: { id: token.sub },
          select: { username: true, isPlatformAdmin: true },
        });

        if (user) {
          token.username = user.username as string | null;
          token.isPlatformAdmin = user.isPlatformAdmin as boolean;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub!;
        session.user.username = (token.username as string | null) ?? null;
        session.user.isPlatformAdmin = (token.isPlatformAdmin as boolean) ?? false;
      }
      return session;
    },
  },
});
