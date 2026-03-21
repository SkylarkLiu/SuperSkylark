import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";
import type { AppRole } from "@/lib/auth/roles";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      username: string;
      role: AppRole;
      registeredToolSlugs: string[];
      permissions: string[];
    };
  }

  interface User {
    username?: string;
    role?: AppRole;
    registeredToolSlugs?: string[];
    permissions?: string[];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    username?: string;
    role?: AppRole;
    registeredToolSlugs?: string[];
    permissions?: string[];
  }
}
