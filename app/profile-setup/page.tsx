
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Globe,
  Loader2,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const countries = [
  "Nigeria",
  "Ghana",
  "South Africa",
  "Kenya",
  "Uganda",
  "Tanzania",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Netherlands",
  "Ireland",
  "Sweden",
  "Norway",
  "Switzerland",
  "India",
  "Pakistan",
  "Bangladesh",
  "China",
  "Japan",
  "South Korea",
  "United Arab Emirates",
  "Saudi Arabia",
  "Qatar",
  "Brazil",
  "Mexico",
  "Argentina",
  "New Zealand",
  "Other"
];

export default function ProfileSetupPage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"error" | "success">("error");

  useEffect(() => {
    async function checkAccount() {
      const supabase = createClient();

      const {
        data: { user },
        error
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/auth");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("profile_completed")
        .eq("id", user.id)
        .maybeSingle();

      if (profile?.profile_completed) {
        router.replace("/camera");
        return;
      }

      setChecking(false);
    }

    checkAccount();
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const cleanUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setNoticeType("error");
      setNotice(
        "Your username must be 3–20 characters and contain only letters, numbers or underscores."
      );
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { error } = await supabase
        .from("profiles")
        .insert({
          id: user.id,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          username: cleanUsername,
          country,
          phone_number: phone.trim() || null,
          profile_completed: true,
          updated_at: new Date().toISOString()
        });

      if (error) {
        if (error.code === "23505") {
          throw new Error(
            "That username is already taken. Please choose another one."
          );
        }

        throw error;
      }

      setNoticeType("success");
      setNotice("Your profile has been saved. Welcome to VibeChat!");

      router.replace("/camera");
    } catch (error) {
      setNoticeType("error");
      setNotice(
        error instanceof Error
          ? error.message
          : "We could not save your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="profile-setup-shell">
        <div className="profile-loading">
          <Loader2 className="spin" size={30} />
          <p>Preparing your VibeChat experience...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-setup-shell">
      <div className="profile-glow profile-glow-one" />
      <div className="profile-glow profile-glow-two" />

      <header className="profile-topbar">
        <Link href="/" className="profile-brand">
          <span className="profile-brand-icon">
            <Camera size={20} />
          </span>
          vibe<span>chat</span><i>.</i>
        </Link>

        <span className="profile-step">PROFILE SETUP · 01</span>
      </header>

      <section className="profile-setup-card">
        <div className="profile-avatar-placeholder">
          <UserRound size={34} />
          <span><Camera size={13} /></span>
        </div>

        <div className="profile-eyebrow">
          ONE LAST STEP
        </div>

        <h1>Make it yours.</h1>

        <p className="profile-description">
          Tell us a little about yourself. Your people should know
          who they are connecting with.
        </p>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="profile-name-grid">
            <div className="profile-field">
              <label htmlFor="first-name">First name</label>
              <input
                id="first-name"
                type="text"
                autoComplete="given-name"
                placeholder="First name"
                required
                maxLength={50}
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="last-name">Last name</label>
              <input
                id="last-name"
                type="text"
                autoComplete="family-name"
                placeholder="Last name"
                required
                maxLength={50}
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="username">Username</label>
            <div className="profile-input-with-prefix">
              <span>@</span>
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="yourusername"
                required
                minLength={3}
                maxLength={20}
                value={username}
                onChange={(event) =>
                  setUsername(
                    event.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9_]/g, "")
                  )
                }
              />
            </div>
            <small>
              Your unique VibeChat identity. Letters, numbers and underscores.
            </small>
          </div>

          <div className="profile-field">
            <label htmlFor="country">Country</label>
            <div className="profile-select-wrap">
              <Globe size={17} />
              <select
                id="country"
                required
                value={country}
                onChange={(event) => setCountry(event.target.value)}
              >
                <option value="">Choose your country</option>
                {countries.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="phone">
              Phone number <span className="optional">(Optional)</span>
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+234 800 000 0000"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              maxLength={25}
            />
            <small>
              You can add your number later if you prefer.
            </small>
          </div>

          {notice && (
            <div
              className="profile-notice"
              data-type={noticeType}
              role="status"
            >
              {noticeType === "success" && <CheckCircle2 size={17} />}
              {notice}
            </div>
          )}

          <button
            className="profile-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="spin" size={18} />
                Saving profile...
              </>
            ) : (
              <>
                Continue to VibeChat
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="profile-privacy">
          <ShieldCheck size={17} />
          <span>
            Your personal information is protected by VibeChat&apos;s privacy controls.
          </span>
        </div>

        <p className="profile-footer-note">
          Your profile photo can be added after setup.
        </p>
      </section>

      <footer className="profile-company">
        Created by <strong>Ayanfe Innovation Labs Limited.</strong>
      </footer>
    </main>
  );
      }
