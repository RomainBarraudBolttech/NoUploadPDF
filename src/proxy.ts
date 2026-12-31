import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToolBySlug } from "@/lib/tools/registry";

export function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);

  if (segments.length === 1 && !getToolBySlug(segments[0])) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), {
      status: 404,
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
