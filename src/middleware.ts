import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Allow if no specific role/permission check needed from middleware
    // (fine-grained checks happen in API routes and page components)
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        // If there's a token, user is authenticated
        return !!token;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    // Protect all dashboard routes, API routes except auth
    "/((?!login|_next/static|_next/image|favicon.ico|manifest.json|sw.js|api/auth|api/health).*)",
  ],
};
