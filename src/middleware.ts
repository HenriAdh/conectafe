import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const user = req.auth?.user;

  const isOnboarding = nextUrl.pathname === "/app/onboarding/username";
  const isAppRoute = nextUrl.pathname.startsWith("/app");
  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isPublicRoute =
    nextUrl.pathname.startsWith("/churches") ||
    nextUrl.pathname.startsWith("/events") ||
    nextUrl.pathname.startsWith("/posts") ||
    nextUrl.pathname.startsWith("/members");

  if (isAuthRoute) return;

  if (!isLoggedIn) {
    if (isAppRoute || isAdminRoute) {
      const signInUrl = new URL("/api/auth/signin", nextUrl.origin);
      signInUrl.searchParams.set("callbackUrl", nextUrl.href);
      return NextResponse.redirect(signInUrl);
    }
    return;
  }

  const needsOnboarding = !user?.username;

  if (needsOnboarding && !isOnboarding && (isAppRoute || isAdminRoute || isPublicRoute)) {
    const onboardingUrl = new URL("/app/onboarding/username", nextUrl.origin);
    return NextResponse.redirect(onboardingUrl);
  }

  if (!needsOnboarding && isOnboarding) {
    return NextResponse.redirect(new URL("/app/feed", nextUrl.origin));
  }

  if (isAdminRoute && !user?.isPlatformAdmin) {
    return NextResponse.redirect(new URL("/404", nextUrl.origin));
  }
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
