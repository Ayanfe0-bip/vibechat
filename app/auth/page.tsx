
"use client";

import { useState, type FormEvent } from "react";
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

  async function submit(event: FormEvent<HTMLFormElement>) {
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
        setNotice(
          "Your registration has been submitted. Check your email and click the confirmation link to verify your address."
        );
        setPassword("");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        const user = data.user;

        if (!user) {
          throw new Error("We could not retrieve your account. Please try again.");
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("profile_completed")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw new Error("We could not load your profile. Please try again.");
        }

        if (profile?.profile_completed) {
          window.location.assign("/camera");
        } else {
          window.location.assign("/profile-setup");
        }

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

        <h1>
          {mode === "signup" ? "Come on in." : "Welcome back."}
        </h1>

        <p className="auth-lead">
          {mode === "signup"
            ? "Create your VibeChat account with your email address."
            : "Sign in to continue to your VibeChat account."}
        </p>

        <form className="auth-detail-form" onSubmit={submit}>
          <label htmlFor="auth-email">Email address</label>

          <div
            className="auth-input-wrap"
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center"
            }}
          >
            <Mail
              size={17}
              style={{
                position: "absolute",
                left: "14px",
                color: "#aaa6bd",
                pointerEvents: "none"
              }}
            />

            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              style={{ paddingLeft: "43px" }}
            />
          </div>

          <label htmlFor="auth-password">Password</label>

          <input
            id="auth-password"
            type="password"
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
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

        <div
          className="auth-mode-switch"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "6px",
            marginTop: "23px",
            padding: "14px 12px",
            border: "1px solid rgba(164,119,255,.18)",
            borderRadius: "12px",
            background: "rgba(164,119,255,.07)",
            textAlign: "center"
          }}
        >
          <span
            style={{
              color: "#aaa6bd",
              fontSize: "12px"
            }}
          >
            {mode === "signup"
              ? "Already on VibeChat?"
              : "New to VibeChat?"}
          </span>

          <button
            type="button"
            onClick={() =>
              changeMode(mode === "signup" ? "signin" : "signup")
            }
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "3px 2px",
              border: "none",
              background: "transparent",
              color: "#c5a6ff",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer"
            }}
          >
            {mode === "signup" ? "Sign in" : "Create account"}
            <ArrowRight size={13} />
          </button>
        </div>

        {notice && (
          <div
            className="auth-notice"
            role="status"
            data-type={noticeType}
            style={{
              borderColor:
                noticeType === "success"
                  ? "rgba(80,220,160,.3)"
                  : "rgba(255,100,120,.3)",
              background:
                noticeType === "success"
                  ? "rgba(80,220,160,.08)"
                  : "rgba(255,100,120,.08)",
              color:
                noticeType === "success"
                  ? "#9ce9c5"
                  : "#ffabb5"
            }}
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
