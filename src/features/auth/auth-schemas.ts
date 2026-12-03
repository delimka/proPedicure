import { z } from "zod";

/** Schemas return translation keys as messages; forms translate them at render time. */
export const loginSchema = z.object({
  email: z.string().trim().email("auth.errors.invalidEmail"),
  password: z.string().min(1, "auth.errors.required"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "auth.errors.nameTooShort").max(120),
    email: z.string().trim().email("auth.errors.invalidEmail"),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{6,20}$/, "auth.errors.invalidPhone"),
    password: z.string().min(8, "auth.errors.passwordTooShort"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "auth.errors.passwordsMismatch",
    path: ["confirmPassword"],
  });

export const newPasswordSchema = z
  .object({
    password: z.string().min(8, "auth.errors.passwordTooShort"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "auth.errors.passwordsMismatch",
    path: ["confirmPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
