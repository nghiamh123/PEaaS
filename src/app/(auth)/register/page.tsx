import { signUpAction } from "@/server/auth.actions";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = {
  title: "Đăng ký",
  description: "Join PromptMaster AI.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" action={signUpAction} />;
}
