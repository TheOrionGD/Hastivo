import { AuthForm, FloatInput, BorderBeam, SmoothButton } from "@/components/ui/smoothui";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { useLanguage } from "@/hooks/useLanguage";

export default function RegisterPage() {
  const { translate } = useLanguage();
  return (
    <AuthLayout
      contained
      topLabel={translate("auth.createAccount")}
      headline="Begin a New Way to Connect."
      support="Create your account and experience communication without boundaries."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
