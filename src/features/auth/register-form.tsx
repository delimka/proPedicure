import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { formatPersonName } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import { registerSchema, type RegisterValues } from "./auth-schemas";
import { FormField } from "./form-field";

export function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useTranslation();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async ({ fullName, email, phone, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: formatPersonName(fullName), phone },
        emailRedirectTo: `${window.location.origin}/booking`,
      },
    });
    if (error) {
      setError("root", { message: error.message });
      return;
    }
    if (data.session) {
      toast.success(t("auth.registered"));
      onSuccess();
      return;
    }
    setPendingEmail(email);
  });

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingEmail) return;
    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({
      email: pendingEmail,
      token: code.trim(),
      type: "signup",
    });
    setVerifying(false);
    if (error) {
      toast.error(t("auth.errors.codeInvalid"));
      return;
    }
    toast.success(t("auth.registered"));
    onSuccess();
  }

  if (pendingEmail) {
    return (
      <form onSubmit={verify} className="grid gap-4 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-primary">
          <MailCheck className="size-6" />
        </span>
        <div className="space-y-1">
          <p className="font-serif text-2xl font-semibold">{t("auth.checkEmail")}</p>
          <p className="text-sm text-muted-foreground">
            {t("auth.checkEmailHint", { email: pendingEmail })}
          </p>
        </div>
        <Input
          aria-label={t("auth.code")}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          className="text-center text-lg tracking-[0.5em]"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <Button type="submit" size="lg" disabled={verifying || code.trim().length < 6}>
          {verifying ? <Loader2 className="animate-spin" /> : null}
          {t("auth.verify")}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <FormField id="reg-name" label={t("auth.fullName")} error={errors.fullName?.message}>
        <Input id="reg-name" autoComplete="name" {...register("fullName")} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="reg-email" label={t("auth.email")} error={errors.email?.message}>
          <Input id="reg-email" type="email" autoComplete="email" {...register("email")} />
        </FormField>
        <FormField id="reg-phone" label={t("auth.phone")} error={errors.phone?.message}>
          <Input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+372"
            {...register("phone")}
          />
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="reg-password" label={t("auth.password")} error={errors.password?.message}>
          <PasswordInput id="reg-password" autoComplete="new-password" {...register("password")} />
        </FormField>
        <FormField
          id="reg-confirm"
          label={t("auth.confirmPassword")}
          error={errors.confirmPassword?.message}
        >
          <PasswordInput
            id="reg-confirm"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
        </FormField>
      </div>

      {errors.root ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errors.root.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-1">
        {isSubmitting ? <Loader2 className="animate-spin" /> : null}
        {t("auth.createAccount")}
      </Button>
    </form>
  );
}
