/**
 * OAuth 소셜 로그인(Google, Kakao) 플랫폼별 설정 및 임시 쿠키 상수
 */
export type OAuthProvider = "google" | "kakao";

export interface OAuthProviderConfig {
  authUrl: string;
  tokenUrl: string;
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
  scope?: string;
}

export const OAUTH_COOKIE = {
  STATE: "oauth_state",
  REDIRECT: "oauth_redirect",
} as const;

/**
 * 소셜 로그인 플랫폼별 OAuth 2.0 설정 반환
 *
 * 반환 객체 구성:
 * {
 *   authUrl      - 사용자를 이동시킬 소셜 인가(로그인) 페이지 URL
 *   tokenUrl     - 일회용 code를 access_token으로 교환할 토큰 서버 URL
 *   clientId     - 소셜 개발자 콘솔에서 발급받은 앱 공개 식별자
 *   clientSecret - 토큰 교환 시 서버 신분을 증명하는 비밀키 (외부 노출 금지)
 *   redirectUri  - 로그인 완료 후 code를 받아 돌아올 우리 서버의 콜백 주소
 *   scope        - 사용자에게 동의를 요청할 개인정보 권한 범위 (선택)
 * }
 */
export function getOAuthConfig(provider: OAuthProvider): OAuthProviderConfig {
  const configs: Record<OAuthProvider, OAuthProviderConfig> = {
    google: {
      authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URI,
      scope: "openid email profile",
    },
    kakao: {
      authUrl: "https://kauth.kakao.com/oauth/authorize",
      tokenUrl: "https://kauth.kakao.com/oauth/token",
      clientId: process.env.KAKAO_REST_API_KEY,
      clientSecret: process.env.KAKAO_CLIENT_SECRET,
      redirectUri: process.env.KAKAO_REDIRECT_URI,
    },
  };

  return configs[provider];
}
