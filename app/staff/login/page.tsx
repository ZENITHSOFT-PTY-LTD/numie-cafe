import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Staff login" };

export default function StaffLoginPage() {
  return (
    <div className="mx-auto max-w-sm py-12">
      <h1 className="text-3xl font-bold">Staff login</h1>
      <p className="mt-2 text-muted">Sign in to see incoming orders.</p>
      <LoginForm />
    </div>
  );
}
