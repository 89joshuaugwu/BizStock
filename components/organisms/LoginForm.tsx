"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { loginWithEmail } from "@/lib/auth";

const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/user-not-found": "Incorrect email or password.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
};

function friendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code;
  if (code && FIREBASE_ERROR_MESSAGES[code]) return FIREBASE_ERROR_MESSAGES[code];
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

function LoginFormFields() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error,setError]=useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if(loading)return;
    setError("");
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      toast.success("Welcome back!");
      const next = searchParams.get("next");
      router.push(next && (next === "/dashboard" || next.startsWith("/dashboard/")) && !next.includes("\\") ? next : "/dashboard");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      <Input
        label="Email"
        name="email"
        autoComplete="email"
        type="email"
        placeholder="you@business.com"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <div className="relative"><Input
        label="Password"
        name="password"
        autoComplete="current-password"
        type={visible?"text":"password"}
        className="pr-12"
        placeholder="Your password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      /><button type="button" aria-label={visible?"Hide password":"Show password"} aria-pressed={visible} onClick={()=>setVisible(v=>!v)} className="absolute bottom-1 right-1 grid h-10 w-10 place-items-center rounded-lg text-text-secondary hover:bg-slate-100">{visible?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></div>{error&&<p role="alert" className="rounded-xl border border-error/15 bg-error-50 p-3 text-sm text-error">{error}</p>}
      <Button type="submit" fullWidth size="lg" loading={loading}>
        Log in
      </Button>
    </form>
  );
}

/** Wrapped in its own Suspense boundary here (rather than in the parent
 * Server Component) since useSearchParams() requires one. */
export function LoginForm() {
  return (
    <Suspense fallback={<div className="mt-8 h-56 animate-pulse rounded-lg bg-slate-100" />}>
      <LoginFormFields />
    </Suspense>
  );
}
