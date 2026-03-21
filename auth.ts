import Credentials from "next-auth/providers/credentials";
import NextAuth from "next-auth";

import { prisma } from "@/lib/db/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { getPermissionsForRole, normalizeRole } from "@/lib/auth/roles";

const authSecret =
  process.env.AUTH_SECRET ??
  (process.env.NODE_ENV === "development"
    ? "dev-only-superskylark-auth-secret-change-me"
    : undefined);

export const authProviderFlags = {
  credentials: true,
} as const;

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret,
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        identifier: { label: "Identifier", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const identifier = String(credentials?.identifier ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");

        if (!identifier || !password) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            OR: [
              { email: identifier },
              { username: identifier },
            ],
          },
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            image: true,
            role: true,
            passwordHash: true,
            registeredToolSlugs: true,
          },
        });

        if (!user?.passwordHash) {
          return null;
        }

        const passwordValid = await verifyPassword(password, user.passwordHash);

        if (!passwordValid) {
          return null;
        }

        return {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          image: user.image,
          role: normalizeRole(user.role),
          registeredToolSlugs: user.registeredToolSlugs,
          permissions: getPermissionsForRole(user.role),
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.username = user.username;
        token.role = normalizeRole(user.role);
        token.registeredToolSlugs = user.registeredToolSlugs ?? [];
        token.permissions = getPermissionsForRole(user.role);
      }

      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.username = String(token.username ?? "");
        session.user.role = normalizeRole(typeof token.role === "string" ? token.role : undefined);
        session.user.registeredToolSlugs = Array.isArray(token.registeredToolSlugs)
          ? token.registeredToolSlugs.map(String)
          : [];
        session.user.permissions = Array.isArray(token.permissions)
          ? token.permissions.map(String)
          : getPermissionsForRole(session.user.role);
      }

      return session;
    },
  },
  trustHost: true,
});
