import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";
import { newPasswordSchema, type NewPasswordValues } from "./auth-schemas";
import { FormField } from "./form-field";

export function UpdatePasswordForm({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({ resolver: zodResolver(newPasswordSchema) });

  const onSubmit = handleSubmit(async ({ password }) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError("root", { message: error.message });
      return;
    }
    toast.success(t("auth.passwordUpdated"));
    onSuccess();
  });

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <FormField id="new-password" label={t("auth.newPassword")} error={errors.password?.message}>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          {...register("password")}
        />
      </FormField>
      <FormField
        id="new-password-confirm"
        label={t("auth.confirmPassword")}
        error={errors.confirmPassword?.message}
      >
        <Input
          id="new-password-confirm"
          type="password"
          autoComplete="new-password"
          {...register("confirmPassword")}
        />
      </FormField>
      {errors.root ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errors.root.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" /> : null}
        {t("auth.savePassword")}
      </Button>
    </form>
  );
}
