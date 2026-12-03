import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { AuthScreen } from "@/features/auth/auth-screen";

export default function LoginPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("nav.signIn"));
  return <AuthScreen />;
}
