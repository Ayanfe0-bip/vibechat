
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Mail,
  Phone,
  ShieldCheck
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Method =
  | "google"
  | "apple"
  | "x"
  | "facebook"
  | "email"
  | "phone";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.25 5.47-4.73 7.16l7.62 5.91c4.45-4.1 7.18-10.14 7.18-17.54Z"/>
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.81l-7.62-5.91c-2.12 1.42-4.83 2.27-8.28 2.27-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
    </svg>
  );
}

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M16.37 12.27c.02 2.17 1.9 2.89 1.92 2.9-.02.05-.3 1.03-.99 2.04-.6.88-1.22 1.75-2.2 1.77-.96.02-1.27-.57-2.37-.57s-1.45.55-2.36.59c-.95.04-1.67-.95-2.27-1.83-1.23-1.78-2.17-5.03-.91-7.22.63-1.09 1.76-1.78 2.99-1.8.93-.02 1.8.63 2.37.63.56 0 1.62-.78 2.73-.67.47.02 1.8.19 2.65 1.43-.07.04-1.58.92-1.56 2.73ZM14.58 6.4c.5-.6.84-1.43.75-2.26-.72.03-1.6.48-2.12 1.08-.47.54-.88 1.38-.77 2.19.8.06 1.64-.41 2.14-1.01Z"/>
    </svg>
  );
}

function XMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.42L5.56 22H2.43l7.25-8.29L1.8 2h6.4l4.43 6.77L18.9 2Zm-1.1 17.9h1.73L7.27 4H5.4l12.4 15.9Z"/>
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.86v-8.39H7.08V12h3.04V9.35c0-3 1.79-4.66 4.53-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.96.92-1.96 1.87V12h3.34l-.53 3.47h-2.81v8.39A12 12 0 0 0 24 12Z"/>
    </svg>
  );
}

export default function AuthPage() {
  const [method, setMethod] = useState<Method | null>(null);
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function choose(next: Method) {
    setMethod(next);
    setNotice("");

    if (next !== "google") {
      if (next === "email" || next === "phone") return;

      setNotice(
        "This sign-in provider will be activated after its credentials are connected in Supabase."
      );
      return;
    }

    try {
      setLoading(true);

      const supabase = createClient();

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "select_account"
          }
        }
      });

      if (error) {
        setNotice(error.message);
        setLoading(false);
      }
    } catch {
      setNotice(
        "Unable to start Google sign-in. Please check your Supabase configuration."
      );
      setLoading(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setNotice(
      "Email and phone verification are being connected. Please try again shortly."
    );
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

        <h1>Come on in.</h1>

        <p className="auth-lead">
          Sign in or create an account to find your people.
        </p>

        <div className="auth-social-list">
          <button
            className="auth-option"
            onClick={() => choose("google")}
            disabled={loading}
          >
            <span className="auth-logo google-logo">
              <GoogleMark />
            </span>
            <span>
              {loading ? "Connecting to Google..." : "Continue with Google"}
            </span>
            <ArrowRight size={16} />
          </button>

          <button
            className="auth-option"
            onClick={() => choose("apple")}
          >
            <span className="auth-logo apple-logo">
              <AppleMark />
            </span>
            <span>Continue with Apple</span>
            <ArrowRight size={16} />
          </button>

          <button
            className="auth-option"
            onClick={() => choose("x")}
          >
            <span className="auth-logo x-logo">
              <XMark />
            </span>
            <span>Continue with X</span>
            <ArrowRight size={16} />
          </button>

          <button
            className="auth-option"
            onClick={() => choose("facebook")}
          >
            <span className="auth-logo facebook-logo">
              <FacebookMark />
            </span>
            <span>Continue with Facebook</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="auth-divider">
          <span />
          or use your details
          <span />
        </div>

        <div className="auth-methods">
          <button
            className={
              method === "phone"
                ? "auth-method active"
                : "auth-method"
            }
            onClick={() => choose("phone")}
          >
            <Phone size={17} />
            Phone number
          </button>

          <button
            className={
              method === "email"
                ? "auth-method active"
                : "auth-method"
            }
            onClick={() => choose("email")}
          >
            <Mail size={17} />
            Email address
          </button>
        </div>

        {method === "email" && (
          <form
            className="auth-detail-form"
            onSubmit={submit}
          >
            <label htmlFor="auth-email">
              Email address
            </label>

            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />

            <button type="submit">
              Continue with email
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {method === "phone" && (
          <form
            className="auth-detail-form"
            onSubmit={submit}
          >
            <label htmlFor="auth-phone">
              Phone number
            </label>

            <input
              id="auth-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000"
            />

            <button type="submit">
              Send verification code
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        {notice && (
          <div className="auth-notice" role="status">
            {notice}
          </div>
        )}

        <div className="auth-safety">
          <ShieldCheck size={16} />
          <span>
            Secure sign-in. You must be at least 15 to use VibeChat.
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
