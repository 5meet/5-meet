"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY } from "@/features/auth/hooks/useCurrentUser";

import Label from "@/components/ui/Form/label/Label";
import Input from "@/components/ui/Form/input/Input";
import Button from "@/components/ui/Button/Button";
import PasswordInput from "@/components/ui/Form/input/PasswordInput";
import FormErrorMessage from "@/components/ui/Form/formErrorMessage/FormErrorMessage";

import SocialLoginButton from "../../components/SocialLoginButton";
import { loginAction } from "../actions/loginActions";
import { useDebouncedTrigger } from "@/lib/hooks/useDebouncedTrigger";
import { useModal } from "@/contexts/ModalContext";
import Link from "next/link";
import SocialLoginButton2 from "../../components/SocialLoginButton2";

interface LoginFormProps {
  redirect: string;
}

interface LoginFormValue {
  email: string;
  password: string;
}

export default function LoginForm({ redirect }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isValid, touchedFields, isSubmitting, isValidating },
  } = useForm<LoginFormValue>({ mode: "onBlur" });

  const { openAlert } = useModal();
  const router = useRouter();
  const queryClient = useQueryClient();

  const emailValue = watch("email");
  const passwordValue = watch("password");

  const onSubmit = async (data: LoginFormValue) => {
    const result = await loginAction(data);

    if (!result.success) {
      openAlert({
        message: result.message ?? "로그인에 실패했습니다.",
      });
      return;
    }

    await queryClient.resetQueries({
      queryKey: CURRENT_USER_QUERY_KEY,
      exact: true,
    });

    // 로그인 성공 후 원래 목적지로 이동
    router.replace(redirect);
    router.refresh();
  };

  useDebouncedTrigger({
    trigger,
    touchedFields,
    value: emailValue,
    field: "email",
  });

  useDebouncedTrigger({
    trigger,
    touchedFields,
    value: passwordValue,
    field: "password",
  });

  return (
    <section
      className="
      w-full max-w-[343px] min-h-[746px]
      rounded-2xl bg-white
      px-4 py-9
      min-[744px]:max-w-[568px]
      min-[744px]:min-h-[756px]
      min-[744px]:px-10
    "
      aria-labelledby="login-title"
    >
      <h1
        id="login-title"
        className="mb-8 text-center text-lg font-bold text-gray-900"
      >
        로그인
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2">
        {/* 이메일 영역 */}
        <div className="flex flex-col">
          <Label htmlFor="email" required className="mb-2">
            이메일
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="이메일을 입력해주세요"
            isError={!!errors.email}
            {...register("email", {
              required: "이메일을 입력해주세요.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "올바른 이메일 형식을 입력해주세요.",
              },
            })}
          />

          <FormErrorMessage message={errors.email?.message} />
        </div>

        {/* 비밀번호 영역 */}
        <div className="flex flex-col">
          <Label htmlFor="password" required className="mb-2">
            비밀번호
          </Label>

          <PasswordInput
            id="password"
            placeholder="비밀번호를 입력해주세요"
            isError={!!errors.password}
            {...register("password", {
              required: "비밀번호를 입력해주세요.",
              validate: (value) => {
                if (/\s/.test(value)) {
                  return "비밀번호에는 공백을 사용할 수 없습니다.";
                }

                if (value.length < 8) {
                  return "비밀번호는 8자 이상 입력해주세요.";
                }

                return true;
              },
            })}
          />

          <FormErrorMessage message={errors.password?.message} />
        </div>

        <Button
          type="submit"
          fullWidth
          className="mt-4"
          isLoading={isSubmitting}
          disabled={!isValid || isValidating || isSubmitting}
        >
          로그인
        </Button>
      </form>

      {/* 소셜 로그인 구분선 */}
      <div className="my-8 flex items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1 bg-gray-300" />
        <span className="text-sm text-gray-500">SNS 계정으로 로그인</span>
        <div className="h-px flex-1 bg-gray-300" />
      </div>

      <div className="flex w-full flex-col gap-3 min-[744px]:flex-row">
        {/* <SocialLoginButton
          provider="google"
          redirect={redirect}
          className="min-[744px]:min-w-0 min-[744px]:flex-1"
        />
        <SocialLoginButton
          provider="kakao"
          redirect={redirect}
          className="min-[744px]:min-w-0 min-[744px]:flex-1"
        /> */}
        <SocialLoginButton2 provider="google" redirect={redirect} />
        <SocialLoginButton2 provider="kakao" redirect={redirect} />
      </div>

      {/* 회원가입 이동 */}
      <p className="mt-8 text-center text-sm text-gray-700">
        같이달램이 처음이신가요?{" "}
        <button
          type="button"
          onClick={() => router.push("/signup")}
          className="cursor-pointer font-medium text-primary-500 underline underline-offset-2"
        >
          회원가입
        </button>
      </p>
    </section>
  );
}
