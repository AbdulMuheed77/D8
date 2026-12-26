import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        if (headers) for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  const route = request.nextUrl.pathname;
  const protectedRoute = /^\/(app|admin|teacher)(\/|$)/.test(route);
  if (!protectedRoute) return response;
  response.headers.set("Cache-Control", "private, no-store");
  // Proxy is an optimistic redirect only. Protected pages and server actions
  // verify the user and database role again before returning or mutating data.
  const { data: claimsData } = await supabase.auth.getClaims();
  const redirectWithCookies = (destination: URL) => {
    const redirected = NextResponse.redirect(destination);
    for (const cookie of response.cookies.getAll()) redirected.cookies.set(cookie);
    redirected.headers.set("Cache-Control", "private, no-store");
    return redirected;
  };
  if (!claimsData?.claims?.sub) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/sign-in";
    signIn.searchParams.set("next", route);
    return redirectWithCookies(signIn);
  }
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"] };
