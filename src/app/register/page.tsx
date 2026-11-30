import { redirect } from "next/navigation";
import { getOptionalSession } from "@/lib/session";
import { RegisterForm } from "@/components/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const session = await getOptionalSession();
  if (session?.user) {
    redirect("/");
  }

  return <RegisterForm />;
}
