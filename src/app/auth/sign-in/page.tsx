import React from "react";
import { redirect } from "next/navigation";
import { getServerSession, isNeonAuthConfigured } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <AuthForm authConfigured={isNeonAuthConfigured()} />
    </main>
  );
}
