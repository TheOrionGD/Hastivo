import { UnlockFaceId, BorderBeam, SmoothButton, CountBadge } from "@/components/ui/smoothui";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { UpgradeAccountForm } from "@/components/auth/UpgradeAccountForm";
import { useLanguage } from "@/hooks/useLanguage";

export default function UpgradeAccountPage() {
  const { translate } = useLanguage();
  return (
    <AuthLayout
      contained
      headline="Keep Every Connection You Make."
      support="Turn your guest session into a permanent account without starting over or losing its saved data."
    >
      <UpgradeAccountForm />
    </AuthLayout>
  );
}
