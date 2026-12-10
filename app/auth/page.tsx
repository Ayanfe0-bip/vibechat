
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Mail,
  ShieldCheck
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signup" | "signin";

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setNotice("");

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`
          }
        });

        if (error) throw error;

        setNoticeType("success");
        setNotice("Your account has been created. Check your email and click the confirmation link to verify your address before signing in.");
        setPassword("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        window.location.assign("/");
        return;
      }
    } catch (error) {
      setNoticeType("error");
      setNotice(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setNotice("");
    setPassword("");
  }

  return (
    <main className="auth-shell">
      <div className="auth-glow auth-glow-a" />
      <div className="auth-glow auth-glow-b" />

      <header className="auth-topbar">
        <Link href="/" className="auth-back">
          <ArrowLeft size={17} />
          Back to VibeChat
        </Link>

        <Link href="/" className="auth-wordmark">
          <span className="auth-brand-icon">
            <Camera size={18} />
          </span>
          vibe<span>chat</span><i>.</i>
        </Link>
      </header>

      <section className="auth-card">
        <div className="auth-mini-mark">
          <Camera size={22} />
        </div>

        <div className="auth-eyebrow">
          YOUR WORLD IS WAITING
        </div>

        <h1>{mode === "signup" ? "Come on in." : "Welcome back."}</h1>

        <p className="auth-lead">
          {mode === "signup"
            ? "Create your VibeChat account with your email address."
            : "Sign in to continue to your VibeChat account."}
        </p>

        <form className="auth-detail-form" onSubmit={submit}>
          <label htmlFor="auth-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={17} />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="auth-mode-switch">
          {mode === "signup"
            ? "Already have an account?"
            : "New to VibeChat?"}{" "}
          <button
            type="button"
            onClick={() => changeMode(mode === "signup" ? "signin" : "signup")}
          >
            {mode === "signup" ? "Sign in" : "Create an account"}
          </button>
        </p>

        {notice && (
          <div
            className="auth-notice"
            role="status"
            data-type={noticeType}
          >
            {notice}
          </div>
        )}

        <div className="auth-safety">
          <ShieldCheck size={16} />
          <span>
            Secure email sign-in. You must be at least 15 to use VibeChat.
          </span>
        </div>

        <p className="auth-terms">
          By continuing, you agree to VibeChat’s Terms of Service
          and Privacy Policy.
        </p>
      </section>

      <footer className="auth-footer">
        Created by <b>Ayanfe Innovation Labs Limited.</b>
      </footer>
    </main>
  );
            }
              
