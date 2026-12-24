import { FloatInput, SmoothButton, SoftBlurIn } from "@/components/ui/smoothui";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordForm } from "@/components/auth/RecoveryForms";
import { useLanguage } from "@/hooks/useLanguage";

export default function ResetPasswordPage() {
  const { translate } = useLanguage();
  return (
    <AuthLayout
      headline="Every Voice Deserves to Be Understood."
      support="Choose a new password to secure your account."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}
