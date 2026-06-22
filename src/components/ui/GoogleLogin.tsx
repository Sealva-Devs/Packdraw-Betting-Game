"use client";

import { Button } from "@heroui/react";
import { addToast } from "@/lib/toast";
import { GoogleLogin } from "@react-oauth/google";
import { useAuthStore } from "@/store/auth.store";
import { googleLogin as apiGoogleLogin } from "@/lib/api/auth";
import { initializeWebSocket } from "@/lib/websocket";
import type { AuthResponse } from "@/lib/api/auth";
import { cn } from "@/lib/utils/cn";
import { useRef } from "react";

interface GoogleLoginButtonProps {
  /** Called after successful login (e.g. close modal). */
  onSuccess?: (response: AuthResponse) => void;
  /** Override button appearance to match modal (full width, rounded). */
  useModalStyle?: boolean;
}

export default function GoogleLoginButton({
  onSuccess,
  useModalStyle = false,
}: GoogleLoginButtonProps) {
  const setAuth = useAuthStore((s) => s.setAuth);
  const setLoading = useAuthStore((s) => s.setLoading);
  const buttonRef = useRef<HTMLDivElement>(null);
  const handleSuccess = async (credential: string | undefined) => {
    if (!credential) return;
    setLoading(true);
    try {
      const response = await apiGoogleLogin(credential);
      setAuth(response.user, response.token);
      initializeWebSocket(response.token);
      onSuccess?.(response);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Google sign-in failed. Try again.";
      addToast({
        title: "Google sign-in failed",
        description: message,
        color: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <Button
        type="button"
        onPress={() => {
          console.log("buttonRef", buttonRef.current);
          // Trigger the hidden GoogleLogin button
          buttonRef.current?.querySelector("iframe")?.click();
        }}
        className={cn(
          "absolute top-0 left-0 w-full h-full",
          "flex flex-row justify-center items-center px-3 py-0.5 w-full rounded-full",
          "bg-tab-active-bg text-white",
          "text-sm font-medium leading-[15px] tracking-[-0.02em]",
          "h-10 md:h-9",
          "transition-colors hover:opacity-90"
        )}
      >
        <div className="flex items-center gap-1 mx-auto">
          {/* Google Icon - 16x16px */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          <span className="w-full text-center">Sign in with Google</span>
        </div>
      </Button>
      <div ref={buttonRef} className="opacity-0">
        <GoogleLogin
          theme="filled_black"
          size="large"
          width="320"
          shape="circle"
          onSuccess={(credentialResponse) =>
            handleSuccess(credentialResponse.credential ?? undefined)
          }
          onError={() => {
            addToast({
              title: "Google sign-in failed",
              description: "Please try again",
              color: "danger",
            });
          }}
        />
      </div>
    </div >
  );
}