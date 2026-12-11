// app/api/auth/kakao/route.ts
import { NextRequest } from "next/server";
import { createOAuthAuthorizationResponse } from "@/lib/auth/oauth/authorize";

export async function GET(request: NextRequest) {
  return createOAuthAuthorizationResponse(request, "kakao");
}