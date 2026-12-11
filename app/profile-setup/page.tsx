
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
  UserRound,
  Sparkles,
  AtSign,
  LockKeyhole,
  ImagePlus,
  X,
  Check,
  AlertCircle
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const countries = [
  "Nigeria", "Ghana", "South Africa", "Kenya", "Uganda",
  "Tanzania", "United States", "United Kingdom", "Canada",
  "Australia", "Germany", "France", "Italy", "Spain",
  "Netherlands", "Ireland", "Sweden", "Norway", "Switzerland",
  "India", "Pakistan", "Bangladesh", "China", "Japan",
  "South Korea", "United Arab Emirates", "Saudi Arabia",
  "Qatar", "Brazil", "Mexico", "Argentina", "New Zealand",
  "Other"
];

type UsernameStatus =
  | "idle"
  | "invalid"
  | "checking"
  | "available"
  | "taken"
  | "error";

export default function ProfileSetupPage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [usernameStatus, setUsernameStatus] =
    useState<UsernameStatus>("idle");

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] =
    useState<"error" | "success">("error");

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

  // Check username availability while the user types.
  useEffect(() => {
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanUsername) {
      setUsernameStatus("idle");
      return;
    }

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setUsernameStatus("invalid");
      return;
    }

    let cancelled = false;

    setUsernameStatus("checking");

    const timer = window.setTimeout(async () => {
      try {
        const supabase = createClient();

        const { data, error } = await supabase.rpc(
          "is_username_available",
          { p_username: cleanUsername }
        );

        if (cancelled) return;

        if (error) {
          setUsernameStatus("error");
          return;
        }

        setUsernameStatus(data === true ? "available" : "taken");
      } catch {
        if (!cancelled) {
          setUsernameStatus("error");
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [username]);

  // Create and clean up the selected profile-photo preview.
  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [avatarFile]);

  function handleAvatarChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setNotice("");

    if (!file.type.startsWith("image/")) {
      setNoticeType("error");
      setNotice("Please choose a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNoticeType("error");
      setNotice("Your profile picture must be 5MB or smaller.");
      event.target.value = "";
      return;
    }

    setAvatarFile(file);
  }

  function removeAvatar() {
    setAvatarFile(null);
    setAvatarPreview("");
  }

  function getUsernameMessage() {
    switch (usernameStatus) {
      case "invalid":
        return "Use 3–20 letters, numbers or underscores.";
      case "checking":
        return "Checking username availability...";
      case "available":
        return "This username is available!";
      case "taken":
        return "This username is already taken.";
      case "error":
        return "Could not check username. Try again.";
      default:
        return "Your unique VibeChat identity.";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    const cleanUsername = username.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setNoticeType("error");
      setNotice("Your username must be 3–20 characters and contain only letters, numbers or underscores.");
      return;
    }

    if (!firstName.trim() || !lastName.trim() || !country) {
      setNoticeType("error");
      setNotice("Please complete all required fields.");
      return;
    }

    if (usernameStatus !== "available") {
      setNoticeType("error");
      setNotice(
        usernameStatus === "taken"
          ? "That username is already taken. Please choose another."
          : "Please wait until your username availability has been confirmed."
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

      // Verify availability again before saving.
      const { data: available, error: usernameError } =
        await supabase.rpc("is_username_available", {
          p_username: cleanUsername
        });

      if (usernameError) {
        throw new Error("We could not verify your username. Please try again.");
      }

      if (available !== true) {
        setUsernameStatus("taken");
        throw new Error("That username is no longer available. Please choose another.");
      }

      let avatarUrl: string | undefined;

      // Upload the profile picture when one has been selected.
      if (avatarFile) {
        const extension =
          avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";

        const safeExtension = /^[a-z0-9]+$/.test(extension)
          ? extension
          : "jpg";

        const filePath =
          `${user.id}/${Date.now()}.${safeExtension}`;

        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, avatarFile, {
            cacheControl: "3600",
            upsert: true,
            contentType: avatarFile.type
          });

        if (uploadError) {
          throw new Error(
            "Your profile picture could not be uploaded. Please try another image."
          );
        }

        const { data: publicUrlData } = supabase.storage
          .from("avatars")
          .getPublicUrl(filePath);

        avatarUrl = publicUrlData.publicUrl;
      }

      const profileData: {
        id: string;
        first_name: string;
        last_name: string;
        username: string;
        country: string;
        phone_number: string | null;
        profile_completed: boolean;
        updated_at: string;
        avatar_url?: string;
      } = {
        id: user.id,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: cleanUsername,
        country,
        phone_number: phone.trim() || null,
        profile_completed: true,
        updated_at: new Date().toISOString()
      };

      if (avatarUrl) {
        profileData.avatar_url = avatarUrl;
      }

      const { error: saveError } = await supabase
        .from("profiles")
        .upsert(profileData, { onConflict: "id" });

      if (saveError) {
        if (saveError.code === "23505") {
          throw new Error("That username has just been taken. Please choose another.");
        }

        throw saveError;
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
      <main className="vibe-profile-shell">
        <div className="vibe-profile-glow glow-one" />
        <div className="vibe-profile-glow glow-two" />
        <div className="vibe-profile-loading">
          <div className="vibe-profile-logo">
            <Camera size={25} />
          </div>
          <Loader2 className="vibe-profile-spinner" size={25} />
          <p>Preparing your VibeChat experience...</p>
        </div>
        <style jsx>{`
          .vibe-profile-shell {
            min-height: 100svh;
            display: grid;
            place-items: center;
            position: relative;
            overflow: hidden;
            background: #080713;
            color: white;
            font-family: Arial, sans-serif;
          }
          .vibe-profile-glow {
            position: absolute;
            width: 360px;
            height: 360px;
            border-radius: 50%;
            filter: blur(100px);
            opacity: .2;
          }
          .glow-one { background: #8b42ff; top: -150px; left: -120px; }
          .glow-two { background: #2778ff; bottom: -150px; right: -120px; }
          .vibe-profile-loading {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            color: #aaa6bd;
            font-size: 13px;
          }
          .vibe-profile-logo {
            width: 58px;
            height: 58px;
            display: grid;
            place-items: center;
            border-radius: 18px;
            background: linear-gradient(135deg,#9459ff,#3979ed);
            color: white;
          }
          .vibe-profile-spinner {
            color: #b794ff;
            animation: spin 1s linear infinite;
          }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </main>
    );
  }

  return (
    <main className="vibe-profile-shell">
      <div className="vibe-profile-grid" />
      <div className="vibe-profile-glow glow-one" />
      <div className="vibe-profile-glow glow-two" />
      <div className="vibe-profile-glow glow-three" />

      <header className="vibe-profile-topbar">
        <Link href="/" className="vibe-profile-brand">
          <span className="vibe-profile-brand-icon">
            <Camera size={21} />
          </span>
          <span>vibe<span className="brand-chat">chat</span><i>.</i></span>
        </Link>

        <div className="vibe-profile-progress">
          <span className="progress-dot active" />
          <span className="progress-line" />
          <span className="progress-dot" />
          <span className="progress-line" />
          <span className="progress-dot" />
          <span className="progress-label">PROFILE SETUP</span>
        </div>
      </header>

      <section className="vibe-profile-main">
        <div className="vibe-profile-card">
          <div className="vibe-profile-card-glow" />

          <div className="vibe-profile-content">
            <div className="avatar-upload-area">
              <label
                htmlFor="avatar-upload"
                className="vibe-profile-avatar"
                aria-label="Choose profile picture"
              >
                <div
                  className={`avatar-ring ${avatarPreview ? "has-photo" : ""}`}
                  style={
                    avatarPreview
                      ? { backgroundImage: `url("${avatarPreview}")` }
                      : undefined
                  }
                >
                  {!avatarPreview && (
                    <UserRound size={37} strokeWidth={1.4} />
                  )}
                </div>
                <span className="avatar-camera">
                  <Camera size={14} />
                </span>
                <span className="avatar-spark">
                  <Sparkles size={15} />
                </span>
              </label>

              <input
                id="avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleAvatarChange}
                className="avatar-file-input"
              />

              <div className="avatar-upload-actions">
                <label htmlFor="avatar-upload" className="avatar-upload-label">
                  <ImagePlus size={14} />
                  {avatarPreview ? "Change photo" : "Add profile photo"}
                </label>
                {avatarPreview && (
                  <button
                    type="button"
                    className="avatar-remove"
                    onClick={removeAvatar}
                    aria-label="Remove profile picture"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <span className="avatar-hint">Optional · JPG, PNG or WebP · Max 5MB</span>
            </div>

            <div className="vibe-profile-eyebrow">
              <Sparkles size={13} />
              YOUR VIBE STARTS HERE
            </div>

            <h1>Make it <span>yours.</span></h1>

            <p className="vibe-profile-description">
              Tell us a little about yourself. Your people should know who
              they are connecting with.
            </p>

            <div className="vibe-profile-section-heading">
              <span>PERSONAL DETAILS</span>
              <span className="required-note">* Required fields</span>
            </div>

            <form onSubmit={handleSubmit} className="vibe-profile-form">
              <div className="vibe-profile-name-grid">
                <div className="vibe-profile-field">
                  <label htmlFor="first-name">First name <b>*</b></label>
                  <input
                    id="first-name"
                    type="text"
                    autoComplete="given-name"
                    placeholder="e.g. Alex"
                    required
                    maxLength={50}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                  />
                </div>

                <div className="vibe-profile-field">
                  <label htmlFor="last-name">Last name <b>*</b></label>
                  <input
                    id="last-name"
                    type="text"
                    autoComplete="family-name"
                    placeholder="e.g. Morgan"
                    required
                    maxLength={50}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </div>
              </div>

              <div className="vibe-profile-field">
                <label htmlFor="username">Username <b>*</b></label>
                <div className={`vibe-profile-input-wrap username-${usernameStatus}`}>
                  <span className="vibe-profile-prefix">@</span>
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
                  {usernameStatus === "checking" && (
                    <Loader2 className="input-status-icon spinning" size={17} />
                  )}
                  {usernameStatus === "available" && (
                    <CheckCircle2 className="input-status-icon" size={18} />
                  )}
                  {usernameStatus === "taken" && (
                    <X className="input-status-icon" size={18} />
                  )}
                  {usernameStatus === "invalid" && (
                    <AlertCircle className="input-status-icon" size={18} />
                  )}
                  {usernameStatus === "idle" && (
                    <AtSign className="input-status-icon idle-icon" size={17} />
                  )}
                </div>
                <small className={`username-message username-message-${usernameStatus}`}>
                  {getUsernameMessage()}
                </small>
              </div>

              <div className="vibe-profile-field">
                <label htmlFor="country">Country <b>*</b></label>
                <div className="vibe-profile-select-wrap">
                  <Globe size={18} />
                  <select
                    id="country"
                    required
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                  >
                    <option value="">Choose your country</option>
                    {countries.map((item) => (
                      <option value={item} key={item}>{item}</option>
                    ))}
                  </select>
                  <span className="select-chevron">⌄</span>
                </div>
              </div>

              <div className="vibe-profile-field">
                <label htmlFor="phone">
                  Phone number <span className="optional-label">OPTIONAL</span>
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
                <small>You can add your number later if you prefer.</small>
              </div>

              {notice && (
                <div
                  className="vibe-profile-notice"
                  data-type={noticeType}
                  role="status"
                >
                  {noticeType === "success" && <CheckCircle2 size={17} />}
                  {noticeType === "error" && <AlertCircle size={17} />}
                  {notice}
                </div>
              )}

              <button
                className="vibe-profile-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="vibe-profile-spinner" size={18} />
                    Saving your profile...
                  </>
                ) : (
                  <>
                    Continue to VibeChat
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            <div className="vibe-profile-security">
              <span className="security-icon">
                <LockKeyhole size={15} />
              </span>
              <div>
                 <strong>Your information stays yours.</strong>
                <p>
                  Your personal information is protected by VibeChat&apos;s
                  privacy controls.
                </p>
              </div>
              <ShieldCheck className="security-check" size={19} />
            </div>
          </div>
        </div>

        <div className="vibe-profile-bottom-note">
          <span>CAPTURE.</span>
          <span>CONNECT.</span>
          <span>RELIVE.</span>
        </div>
      </section>

      <footer className="vibe-profile-footer">
        <span>© 2026 VibeChat</span>
        <span className="footer-credit">
          Created by <strong>Ayanfe Innovation Labs Limited.</strong>
        </span>
        <span className="footer-protected">
          <ShieldCheck size={13} /> YOUR WORLD. YOUR VIBE.
        </span>
      </footer>

      <style jsx>{`
        .vibe-profile-shell {
          min-height: 100svh;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          padding: 22px clamp(16px,5vw,65px) 18px;
          background: #080713;
          color: #fff;
          font-family: 'DM Sans', Arial, sans-serif;
        }

        .vibe-profile-grid {
          position: absolute;
          inset: 0;
          z-index: -3;
          opacity: .17;
          background-image:
            linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);
          background-size: 48px 48px;
        }

        .vibe-profile-glow {
          position: absolute;
          z-index: -2;
          width: 430px;
          height: 430px;
          border-radius: 50%;
          filter: blur(105px);
          opacity: .19;
          pointer-events: none;
        }

        .glow-one { top: -220px; left: -140px; background: #813dff; }
        .glow-two { right: -220px; bottom: -180px; background: #236dff; }
        .glow-three {
          top: 38%;
          left: 50%;
          transform: translateX(-50%);
          background: #7026d9;
          opacity: .09;
        }

        .vibe-profile-topbar {
          width: 100%;
          max-width: 1150px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .vibe-profile-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
          font: 700 23px 'Space Grotesk', sans-serif;
          letter-spacing: -1.2px;
        }

        .brand-chat { color: #c5adff; font-weight: 500; }
          .vibe-profile-brand i { color: #9a70ff; font-style: normal; }

        .vibe-profile-brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(140deg,#9659ff,#367be9);
          box-shadow: 0 5px 22px rgba(126,76,255,.3);
        }

        .vibe-profile-progress {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .progress-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #454057;
        }

        .progress-dot.active {
          background: #b38cff;
          box-shadow: 0 0 12px #9b6cff;
        }

        .progress-line { width: 17px; height: 1px; background: #49445c; }

        .progress-label {
          margin-left: 8px;
          color: #9993ad;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .vibe-profile-main {
          width: 100%;
          max-width: 520px;
          margin: 35px auto 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .vibe-profile-card {
          position: relative;
          width: 100%;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 28px;
          background: linear-gradient(145deg,rgba(26,22,49,.97),rgba(15,13,31,.97));
          box-shadow: 0 30px 100px rgba(0,0,0,.48), 0 0 60px rgba(119,69,255,.07);
          backdrop-filter: blur(22px);
        }

        .vibe-profile-card-glow {
          position: absolute;
          top: -180px;
          left: 50%;
          transform: translateX(-50%);
          width: 360px;
          height: 250px;
          border-radius: 50%;
          background: #8747ff;
          filter: blur(100px);
          opacity: .13;
          pointer-events: none;
        }

        .vibe-profile-content {
          position: relative;
          padding: 30px clamp(20px,5vw,39px) 25px;
        }

        .avatar-upload-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 20px;
        }

        .vibe-profile-avatar {
          position: relative;
          display: block;
          width: 86px;
          height: 86px;
          cursor: pointer;
          margin-bottom: 10px;
        }

        .avatar-ring {
          width: 86px;
          height: 86px;
          display: grid;
          place-items: center;
          border-radius: 27px;
          border: 1px solid rgba(194,157,255,.45);
          background: linear-gradient(145deg,rgba(153,92,255,.25),rgba(55,115,244,.17));
          color: #d8c7ff;
          box-shadow: 0 0 35px rgba(144,83,255,.15), inset 0 0 25px rgba(160,117,255,.1);
          background-size: cover;
          background-position: center;
          overflow: hidden;
        }

        .avatar-ring.has-photo {
          border: 2px solid #a77cff;
          box-shadow: 0 0 25px rgba(144,83,255,.3);
        }

        .avatar-camera {
          position: absolute;
          right: -5px;
          bottom: -4px;
          width: 29px;
          height: 29px;
          display: grid;
          place-items: center;
          border: 3px solid #17142e;
          border-radius: 50%;
          background: linear-gradient(140deg,#a477ff,#4b82f1);
          color: white;
        }
        
   
