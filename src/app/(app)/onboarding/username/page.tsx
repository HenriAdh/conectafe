import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding-form";

export default async function OnboardingPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  if (session.user.username) {
    redirect("/app/feed");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold">Bem-vindo ao ConectaFé!</h1>
        <p className="mt-2 text-zinc-600">
          Escolha seu nome de exibição e username para começar.
        </p>
      </div>
      <OnboardingForm />
    </main>
  );
}
