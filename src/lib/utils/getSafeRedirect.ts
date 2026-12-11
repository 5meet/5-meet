export function getSafeRedirect(
  redirect: string | null | undefined,
  fallback = "/",
  origin?: string,
): string {
  // 1. 값이 아예 없으면 기본 경로(fallback)로 이동
  if (!redirect) return fallback;

  // 2. 내부 경로 형식("/")만 허용하고, 프로토콜 상대 URL("//")은 차단
  if (!redirect.startsWith("/") || redirect.startsWith("//")) {
    return fallback;
  }

  try {
    // 3-A. origin(우리 사이트 도메인)이 주어지지 않았을 때의 보수적 검사
    if (!origin) {
      if (redirect.includes("\\") || /[\u0000-\u001F\u007F]/.test(redirect)) {
        return fallback;
      }

      return redirect;
    }

    // 3-B. origin이 주어졌을 때, 실제 URL 객체로 파싱해 최종 목적지(origin) 대조
    const baseUrl = new URL(origin);
    const targetUrl = new URL(redirect, baseUrl);

    if (targetUrl.origin !== baseUrl.origin) {
      return fallback;
    }

    // 안전이 검증된 경로의 pathname + query + hash만 깔끔하게 반환
    return `${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`;
  } catch {
    // URL 파싱 중 에러가 나는 비정상 문자열이면 안전하게 기본 경로 반환
    return fallback;
  }
}
