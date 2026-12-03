import { useTranslation } from "react-i18next";
import { useSeo } from "@/hooks/use-seo";
import { AuthScreen } from "@/features/auth/auth-screen";

export default function LoginPage() {
  const { t } = useTranslation();
  useSeo({ title: t("nav.signIn"), noindex: true });
  return <AuthScreen />;
}
