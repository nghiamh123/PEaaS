import { signInAction } from "@/server/auth.actions";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata = {
  title: "Xác thực",
  description: "Sign in to PromptMaster AI.",
};

export default function LoginPage() {
  return <AuthForm mode="login" action={signInAction} />;
}
