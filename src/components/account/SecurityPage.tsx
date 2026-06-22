"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { requestPasswordReset, disableTwoFactorAuth } from "@/lib/api/security";

export function SecurityPage() {
  const [isRequestingReset, setIsRequestingReset] = useState(false);
  const [isDisabling2FA, setIsDisabling2FA] = useState(false);

  const handleRequestPasswordReset = async () => {
    setIsRequestingReset(true);
    try {
      await requestPasswordReset();
      // TODO: Show success toast notification
      console.log("Password reset email sent");
    } catch (error) {
      console.error("Error requesting password reset:", error);
      // TODO: Show error toast notification
    } finally {
      setIsRequestingReset(false);
    }
  };

  const handleDisable2FA = async () => {
    setIsDisabling2FA(true);
    try {
      await disableTwoFactorAuth();
      // TODO: Show success toast notification
      console.log("Two-factor authentication disabled");
    } catch (error) {
      console.error("Error disabling two-factor authentication:", error);
      // TODO: Show error toast notification
    } finally {
      setIsDisabling2FA(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-5 w-full">
      <h2 className="text-lg leading-[20px] tracking-[-0.02em] font-medium text-white">
        Security
      </h2>

      <div className="flex flex-col items-start gap-5 w-full">
        {/* Change your Password */}
        <div className="flex flex-col items-start gap-4 w-full">
          <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Change your Password
          </span>
          <p className="text-sm leading-[140%] tracking-[-0.02em] font-medium text-[#555F71]">
            For your security, password reset requests will be sent to your account email address.
            If you do not receive an email, please check your spam folder.
          </p>
          <Button
            onPress={handleRequestPasswordReset}
            isLoading={isRequestingReset}
            className="h-9 px-5 bg-[#003E82] rounded-full"
          >
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              Request Password Reset
            </span>
          </Button>
        </div>

        {/* Separator */}
        <div className="w-full h-px bg-[rgba(63,71,84,0.24)]" />

        {/* Two-factor Authentication */}
        <div className="flex flex-col items-start gap-4 w-full">
          <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
            Two-factor Authentication
          </span>
          <p className="text-sm leading-[140%] tracking-[-0.02em] font-medium text-[#555F71]">
            To disable Two-factor authentication enter the code from Authenticator app.
          </p>
          <Button
            onPress={handleDisable2FA}
            isLoading={isDisabling2FA}
            className="h-9 px-5 bg-[#003E82] rounded-full"
          >
            <span className="text-sm leading-[15px] tracking-[-0.02em] font-medium text-white">
              Disable Two-factor Authentication
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
