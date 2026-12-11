/**
 * OAuth 콜백 검증, 소셜 토큰 교환, 백엔드 로그인 및 서비스 쿠키 설정 유틸리티
 */
import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirect } from "@/lib/utils/getSafeRedirect";
import { serverFetch } from "@/lib/api/serverFetch";
import { getOAuthConfig, OAUTH_COOKIE, OAuthProvider } from "./config";

interface BackendOAuthResponse {
  accessToken: string;
  refreshToken: string;
}

/**
 * 콜백의 state를 검증하고 인가 코드를 교환한 뒤 백엔드에서 받은 서비스 토큰을 쿠키에 저장합니다.
 * 콜백 라우트에서 요청과 로그인 시작에 사용한 제공자 이름을 전달하고 처리 결과를 반환합니다.
 */
export async function handleOAuthCallback(
  request: NextRequest,
  provider: OAuthProvider,
) {
  const { searchParams } = request.nextUrl;

  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const error = searchParams.get("error");

  const savedState = request.cookies.get(OAUTH_COOKIE.STATE)?.value;
  const savedRedirect = getSafeRedirect(
    request.cookies.get(OAUTH_COOKIE.REDIRECT)?.value,
    "/meetings",
    request.nextUrl.origin,
  );

  /**
   * OAuth 임시 쿠키를 삭제하고 오류 코드와 함께 로그인 페이지로 이동하는 응답을 만듭니다.
   * 콜백 처리에 실패하면 오류 코드를 전달하고 생성된 응답을 반환합니다.
   */
  const redirectWithError = (errorCode: string) => {
    const res = NextResponse.redirect(
      new URL(`/login?error=${errorCode}`, request.url),
    );
    res.cookies.delete(OAUTH_COOKIE.STATE);
    res.cookies.delete(OAUTH_COOKIE.REDIRECT);
    return res;
  };

  // 1. state 및 기본 파라미터 검증
  if (
    error ||
    !code ||
    !returnedState ||
    !savedState ||
    returnedState !== savedState
  ) {
    console.error(`${provider} OAuth 콜백 검증 실패`, {
      error,
      code: !!code,
      returnedState,
      savedState,
    });
    return redirectWithError(
      error === "access_denied" ? "oauth_cancel" : "oauth_invalid_state",
    );
  }

  const { tokenUrl, clientId, clientSecret, redirectUri } =
    getOAuthConfig(provider);

  if (!clientId || !clientSecret || !redirectUri) {
    console.error(`${provider} OAuth 환경변수 누락`);
    return redirectWithError("oauth_config");
  }

  try {
    // 2. 소셜 토큰 서버에서 access_token 발급
    const tokenResponse = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text();
      console.error(`${provider} 토큰 교환 실패`, {
        status: tokenResponse.status,
        error: errorData,
      });
      return redirectWithError("oauth_token_failed");
    }

    const tokenData = await tokenResponse.json();
    const socialAccessToken = tokenData.access_token;

    if (!socialAccessToken) {
      return redirectWithError("oauth_token_missing");
    }

    // 3. 우리 백엔드 서버에 소셜 토큰 전달 -> 서비스 JWT 발급
    const authData = await serverFetch<BackendOAuthResponse>(
      `/oauth/${provider}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: socialAccessToken,
        }),
      },
    );

    // 4. 최종 목적지로 이동할 응답 생성 및 쿠키 정리/설정
    const response = NextResponse.redirect(new URL(savedRedirect, request.url));

    response.cookies.delete(OAUTH_COOKIE.STATE);
    response.cookies.delete(OAUTH_COOKIE.REDIRECT);

    const isProd = process.env.NODE_ENV === "production";
    response.cookies.set("accessToken", authData.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    response.cookies.set("refreshToken", authData.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error(`${provider} 소셜 로그인 최종 실패`, err);
    return redirectWithError("oauth_failed");
  }
}
