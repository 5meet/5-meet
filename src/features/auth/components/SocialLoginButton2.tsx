import Image from "next/image";
import { cn } from "@/lib/utils";

export type SocialProvider = "google" | "kakao";

interface SocialLoginButtonProps {
  provider: SocialProvider;
  redirect?: string;
  className?: string;
}

const SOCIAL_CONFIG: Record<
  SocialProvider,
  {
    label: string;
    iconSrc: string;
    style: string;
  }
> = {
  google: {
    label: "Google로 계속하기",
    iconSrc: "/icons/social/google.svg",
    style: "border border-gray-200 bg-white text-gray-800 hover:bg-gray-50",
  },
  kakao: {
    label: "카카오로 계속하기",
    iconSrc: "/icons/social/kakao.png",
    style: "bg-[#FEE500] text-[#191919] hover:bg-[#FDD835]",
  },
};

export default function SocialLoginButton2({
  provider,
  redirect = "/meetings",
  className,
}: SocialLoginButtonProps) {
  const { label, iconSrc, style } = SOCIAL_CONFIG[provider];
  const href = `/api/auth/${provider}?${new URLSearchParams({ redirect }).toString()}`;

  // Link대신 a를 사용하는 이유는 prefetch를 통해 버튼 2개 동시에 화면에 보여지면 미리 요청하는것을 방지하기 위해서
  return (
    <a
      href={href}
      className={cn(
        // 공통 Button과 동일한 크기/정렬 스타일
        "flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors",
        style,
        className,
      )}
    >
      <Image src={iconSrc} alt="" width={20} height={20} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}