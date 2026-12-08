import { NextRequest, NextResponse } from "next/server";

export function middleware(
  request: NextRequest
) {
  const password =
    request.cookies.get(
      "mentor-auth"
    )?.value;

  if (
    request.nextUrl.pathname.startsWith(
      "/mentor"
    )
  ) {

    if (
      password !==
      process.env.MENTOR_PASSWORD
    ) {

      return NextResponse.redirect(
        new URL(
          "/mentor-login",
          request.url
        )
      );

    }

  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/mentor/:path*"],
};
