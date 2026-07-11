import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/db";
import { getEffectivePermissions } from "@/lib/permissions";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.isActive) {
          throw new Error("Invalid email or password");
        }

        if (user.role !== "admin") {
          throw new Error("Only admins can sign in with email and password.");
        }

        if (!user.password) {
          throw new Error("This account uses Google login. Please sign in with Google.");
        }

        const isValid = await compare(credentials.password, user.password);

        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        const effectivePermissions = getEffectivePermissions({
          role: user.role,
          permissions: user.permissions as Record<string, boolean> | null,
        });

        return {
          id: user.id,
          email: user.email!,
          name: user.name,
          image: user.image,
          role: user.role,
          permissions: effectivePermissions,
        };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Only check on Google sign-in
      if (account?.provider === "google") {
        if (!user.email) {
          return `/login?error=Could not retrieve email from your Google account.`;
        }

        // Check if user exists in our team and is active
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, isActive: true, role: true },
        });

        if (!dbUser) {
          // Email not found in team members — deny access with custom message
          return `/login?error=You are not authorized to access this boutique.`;
        }

        if (!dbUser.isActive) {
          return `/login?error=Your account has been deactivated. Contact your admin.`;
        }

        return true;
      }

      return true;
    },
    async jwt({ token, user, trigger, session: sessionArg }) {
      if (user) {
        // For OAuth sign-ins, the user object from the provider lacks role/permissions.
        // Fetch the actual user from the database to get their role and permissions.
        if (!(user as any).role && user.email) {
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            select: { id: true, role: true, permissions: true, name: true },
          });
          if (dbUser) {
            const rawPerms = dbUser.permissions as Record<string, boolean> | null;
            (token as any).id = dbUser.id;
            (token as any).role = dbUser.role || "staff";
            (token as any).permissions = getEffectivePermissions({
              role: dbUser.role,
              permissions: rawPerms,
            });
            (token as any).name = dbUser.name;
          }
        } else {
          (token as any).id = user.id;
          (token as any).role = (user as any).role || "staff";
          (token as any).permissions = (user as any).permissions || {};
        }
      }

      // Refresh permissions on update trigger
      if (trigger === "update" && sessionArg) {
        const updated = sessionArg as any;
        if (updated.permissions) {
          (token as any).permissions = updated.permissions;
        }
        if (updated.role) {
          (token as any).role = updated.role;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = (token as any).id;
        (session.user as any).role = (token as any).role || "staff";
        (session.user as any).permissions = (token as any).permissions || {};
      }
      return session;
    },
  },
};
