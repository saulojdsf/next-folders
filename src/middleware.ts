import { MiddlewareConfig, NextRequest, NextResponse } from "next/server";

const publicRoutes = [
  { path: "/sign-in", whenAuthenticated: "redirect" },
  { path: "/register", whenAuthenticated: "redirect" },
  { path: "/pricing", whenAuthenticated: "next" },
] as const;
const REDIRECT_WHEN_UNAUTHENTICATED = "/sign-in";
const REDIRECT_WHEN_AUTHENTICATED = "/dashboard";

export function middleware(request: NextRequest) {
  console.log("Middleware is running");
  const path = request.nextUrl.pathname;
  const publicRoute = publicRoutes.find((route) => route.path === path);
  const authToken = request.cookies.get("auth-token");

  if (!authToken && publicRoute) {
    return NextResponse.next();
  }

  if (!authToken && !publicRoute) {
    return NextResponse.redirect(
      new URL(REDIRECT_WHEN_UNAUTHENTICATED, request.url)
    );
  }

  if (authToken && publicRoute) {
    if (publicRoute.whenAuthenticated === "redirect") {
      return NextResponse.redirect(
        new URL(REDIRECT_WHEN_AUTHENTICATED, request.url)
      );
    }
  }

  if (authToken && !publicRoute) {
    return NextResponse.next();
  }
}

export const config: MiddlewareConfig = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
