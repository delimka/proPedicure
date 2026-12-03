import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { supabase } from "@/lib/supabase";
import { loginSchema, type LoginValues } from "./auth-schemas";
import { FormField } from "./form-field";
import { isPhoneIdentifier, toLoginEmail } from "./identifier";

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useTranslation();
  const [resetting, setResetting] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (values) => {
    const email = toLoginEmail(values.identifier)!;
    const { error } = await supabase.auth.signInWithPassword({ email, password: values.password });
    if (error) {
      const invalid = error.message.toLowerCase().includes("invalid login credentials");
      setError("root", { message: invalid ? t("auth.errors.wrongCredentials") : error.message });
      return;
    }
    toast.success(t("auth.signedIn"));
    onSuccess();
  });

  async function sendReset() {
    const identifier = getValues("identifier")?.trim() ?? "";
    const email = isPhoneIdentifier(identifier) ? null : toLoginEmail(identifier);
    if (!email) {
      setError("identifier", { message: "auth.errors.enterEmailForReset" });
      return;
    }
    setResetting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    setResetting(false);
    if (error) toast.error(error.message);
    else toast.success(t("auth.resetSent"));
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <FormField
        id="login-identifier"
        label={t("auth.emailOrPhone")}
        error={errors.identifier?.message}
      >
        <Input
          id="login-identifier"
          autoComplete="username"
          inputMode="email"
          {...register("identifier")}
        />
      </FormField>
      <FormField id="login-password" label={t("auth.password")} error={errors.password?.message}>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          {...register("password")}
        />
      </FormField>

      {errors.root ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errors.root.message}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-1">
        {isSubmitting ? <Loader2 className="animate-spin" /> : null}
        {t("auth.signIn")}
      </Button>
      <Button
        type="button"
        variant="link"
        className="justify-self-center"
        onClick={sendReset}
        disabled={resetting}
      >
        {t("auth.forgotPassword")}
      </Button>
    </form>
  );
}
