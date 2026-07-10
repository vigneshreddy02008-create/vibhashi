import { withAuth } from "next-auth/middleware";

export const proxy = withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/((?!login|register|_next/static|_next/image|favicon.ico|manifest.json|sw.js|api/auth|api/health).*)",
  ],
};
