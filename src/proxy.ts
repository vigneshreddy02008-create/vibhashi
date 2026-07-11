import { withAuth } from "next-auth/middleware";

export const proxy = withAuth({
  callbacks: {
    authorized: ({ token }) => {
      // If there's a token, user is authenticated
      return !!token;
    },
  },
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    // Protect all dashboard routes, API routes except auth
    "/((?!login|_next/static|_next/image|favicon.ico|manifest.json|sw.js|api/auth|api/health).*)",
  ],
};
