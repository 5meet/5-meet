/**
 * OAuth 인가 요청 URL 조립 및 임시 쿠키(state, redirect) 설정 유틸리티
 */
import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirect } from "@/lib/utils/getSafeRedirect";
import { getOAuthConfig, OAUTH_COOKIE, OAuthProvider } from "./config";

/**
 * OAuth 제공자의 인가 페이지로 리다이렉트하고 state와 로그인 후 이동 경로를 임시 쿠키에 저장합니다.
 * 로그인 시작 라우트에서 요청과 제공자 이름을 전달하고 생성된 응답을 반환합니다.
 */
export function createOAuthAuthorizationResponse(
  request: NextRequest,
  provider: OAuthProvider,
) {
  const { authUrl, clientId, redirectUri, scope } = getOAuthConfig(provider);

  if (!clientId || !redirectUri) {
    console.error(`${provider} OAuth 환경변수가 설정되지 않았습니다.`);
    return NextResponse.redirect(
      new URL("/login?error=oauth_config", request.url),
    );
  }

  const state = crypto.randomUUID();
  const redirect = getSafeRedirect(
    request.nextUrl.searchParams.get("redirect"),
    "/meetings",
    request.nextUrl.origin,
  );

  const url = new URL(authUrl);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  if (scope) {
    url.searchParams.set("scope", scope);
  }

  const response = NextResponse.redirect(url);
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 5,
  };

  response.cookies.set(OAUTH_COOKIE.STATE, state, cookieOptions);
  response.cookies.set(OAUTH_COOKIE.REDIRECT, redirect, cookieOptions);

  return response;
}
