"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { Button, ConfirmDialog, type ButtonProps } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { signOut } from "@/store/actions/auth.actions";
import { useAppDispatch } from "@/store/hooks";

export interface SignOutButtonProps {
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  block?: boolean;
  className?: string;
  /** Hide the text on small screens (icon only). */
  compactOnMobile?: boolean;
}

/** Clearly visible sign-out action, always confirmed before signing out. */
export function SignOutButton({ variant = "secondary", size = "md", block, className, compactOnMobile }: SignOutButtonProps) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        block={block}
        className={className}
        onClick={() => setConfirming(true)}
        leftIcon={<LogOut aria-hidden className="h-4 w-4" />}
        aria-label={compactOnMobile ? t.nav.signOut : undefined}
      >
        <span className={compactOnMobile ? "hidden sm:inline" : undefined}>{t.nav.signOut}</span>
      </Button>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={async () => {
          await dispatch(signOut());
          navigate(routes.home);
        }}
        title={t.nav.signOutConfirmTitle}
        description={t.nav.signOutConfirmBody}
        confirmLabel={t.nav.signOut}
        cancelLabel={t.common.cancel}
      />
    </>
  );
}
