import { redirect } from "next/navigation";
import { getOptionalSession } from "@/lib/session";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getOptionalSession();
  if (session?.user) {
    redirect("/");
  }

  const hasGoogleOAuth = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return <LoginForm hasGoogleOAuth={hasGoogleOAuth} />;
}
