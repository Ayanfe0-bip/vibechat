
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowRight, Camera, MessageCircle, Sparkles, ShieldCheck,
  Users, Play, Menu, X, Zap, Heart, Clock3, WandSparkles,
  Image as ImageIcon, Crown
} from "lucide-react";

const features = [
  {
    icon: Camera,
    title: "A camera full of possibilities",
    text: "Turn everyday moments into something worth sharing with expressive camera tools and creative effects."
  },
  {
    icon: MessageCircle,
    title: "Conversations that feel alive",
    text: "Chat one-to-one or in groups, share voice notes, react and keep your favourite people close."
  },
  {
    icon: Sparkles,
    title: "Your memories, reimagined",
    text: "Life Replay AI will help you rediscover your favourite moments and create personal stories."
  },
  {
    icon: Users,
    title: "Find your kind of people",
    text: "Discover friends, creators and communities while staying in control of who can reach you."
  },
  {
    icon: WandSparkles,
    title: "Reality Pro",
    text: "Explore creative edits, expressive looks and AI-powered style previews."
  },
  {
    icon: ShieldCheck,
    title: "Your privacy comes first",
    text: "Thoughtful controls for your profile, location, stories, contacts and conversations."
  }
];

const highlights = [
  {
    number: "01",
    title: "Capture",
    text: "Make the moment yours with camera tools, effects and stories.",
    icon: Camera
  },
  {
    number: "02",
    title: "Connect",
    text: "Find friends, start conversations and share the little things.",
    icon: Heart
  },
  {
    number: "03",
    title: "Relive",
    text: "Keep the memories that matter close, today and tomorrow.",
    icon: Clock3
  }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [routeChecked, setRouteChecked] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      const supabase = createClient();

      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session) {
        if (active) setRouteChecked(true);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("profile_completed")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!active) return;

      if (error || !profile?.profile_completed) {
        window.location.replace("/profile-setup");
        return;
      }

      window.location.replace("/camera");
    }

    checkExistingSession();

    return () => {
      active = false;
    };
  }, []);
  function closeMenu() {
    setMenuOpen(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }
  if (!routeChecked) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#080808",
          color: "white",
          display: "grid",
          placeItems: "center",
          fontSize: "22px",
          fontWeight: 800
        }}
      >
        VibeChat
      </main>
    );
  }
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#home">
          <span className="brand-mark">
            <Crown size={17} />
            <MessageCircle size={23} fill="white" color="white" />
          </span>
          <span>vibe<span className="brand-light">chat</span><i>.</i></span>
        </a>

        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#safety" onClick={closeMenu}>Safety</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
          <a className="mobile-nav-cta" href="/auth" onClick={closeMenu}>
            Get early access <ArrowRight size={16} />
          </a>
        </nav>

        <a className="header-cta" href="/auth">
          Get early access <ArrowRight size={16} />
        </a>

        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A NEW WAY TO BE SOCIAL
          </div>

          <h1>
            Your world.<br />
            Your <span className="gradient-text">vibe.</span><br />
            Your people.
          </h1>

          <p className="hero-subtitle">
            The moments, messages and memories that bring your
            world closer. Make every connection feel like you.
          </p>

          <div className="hero-actions">
            <a className="button-primary" href="/auth">
              Be the first to join <ArrowRight size={18} />
            </a>

            <a className="button-quiet" href="#features">
              <span className="play-icon">
                <Play size={13} fill="currentColor" />
              </span>
              Explore VibeChat
            </a>
          </div>

          <div className="hero-proof">
            <div className="avatar-stack">
              <span>✦</span>
              <span>♡</span>
              <span>✧</span>
            </div>
            <span>Made for real moments and real connections</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-photo-wrap">
            <img
              className="hero-photo"
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=88"
              alt="Portrait photography inspiration"
            />
            <div className="photo-shade" />
            <div className="photo-caption">
              <span className="live-dot" />
              YOUR MOMENT. YOUR STORY.
            </div>
          </div>

          <div className="floating-card card-camera">
            <span className="float-icon purple"><Camera size={19} /></span>
            <span>
              <b>Reality Pro</b>
              <small>See your best side</small>
            </span>
            <Sparkles size={17} className="float-spark" />
          </div>

          <div className="floating-card card-message">
            <span className="float-icon blue"><MessageCircle size={18} /></span>
            <span>
              <b>Good vibes only</b>
              <small>A message from your people</small>
            </span>
            <span className="message-dot" />
          </div>

          <div className="floating-pill">
            <Zap size={14} fill="currentColor" />
            Made for your moments
          </div>

          <div className="mascot-bubble">
            <Crown size={15} />
            Hey, you!
          </div>
        </div>
      </section>

      <section className="ticker">
        <div className="ticker-track">
          <span>CAPTURE</span><i>✦</i>
          <span>CONNECT</span><i>✦</i>
          <span>RELIVE</span><i>✦</i>
          <span>CREATE</span><i>✦</i>
          <span>SHARE YOUR VIBE</span><i>✦</i>
        </div>
      </section>

      <section className="intro section-pad" id="about">
        <div className="section-kicker">MORE THAN JUST ANOTHER APP</div>

        <div className="intro-grid">
          <h2>
            Life happens in<br />
            <span className="gradient-text">little moments.</span>
          </h2>

          <div className="intro-text">
            <p>
              That laugh you cannot explain. The late-night
              conversation. The picture you will look back on years from now.
            </p>
            <p>
              VibeChat is being created to bring your favourite people,
              creativity and memories together in one expressive space.
            </p>
          </div>
        </div>

        <div className="highlight-grid">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article className="highlight-card" key={item.number}>
                <div className="highlight-top">
                  <span>{item.number}</span>
                  <Icon size={21} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="feature-section section-pad" id="features">
        <div className="section-heading">
          <div>
            <div className="section-kicker">MADE FOR EVERY SIDE OF YOU</div>
            <h2>
              One place. <span className="gradient-text">All your vibes.</span>
            </h2>
          </div>
          <p>
            From spontaneous snaps to meaningful conversations,
            your social world belongs here.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article className="feature-card" key={feature.title}>
                <div className="feature-icon"><Icon size={23} /></div>
                <span className="feature-index">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="showcase section-pad">
        <div className="showcase-copy">
          <div className="section-kicker">YOUR CAMERA. YOUR CANVAS.</div>

          <h2>
            More than a filter.<br />
            <span className="gradient-text">A whole new reality.</span>
          </h2>

          <p>
            Meet VibeChat Reality Pro: a planned creative camera
            suite for expressive looks, cinematic moments and
            AI-powered style previews that keep you recognisably you.
          </p>

          <ul>
            <li><Sparkles size={17} /> Creative camera effects</li>
            <li><WandSparkles size={17} /> AI outfit, hair and makeup previews</li>
            <li><ImageIcon size={17} /> Photo and video creativity</li>
          </ul>

          <span className="coming-soon">PLANNED FOR VIBECHAT</span>
        </div>

        <div className="showcase-art">
          <div className="showcase-orb orb-one" />
          <div className="showcase-orb orb-two" />

          <div className="showcase-image image-back">
            <img
              src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=85"
              alt="Portrait photography inspiration"
            />
          </div>

          <div className="showcase-image image-front">
            <img
              src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=600&q=85"
              alt="Creative portrait inspiration"
            />
          </div>

          <div className="reality-tag">
            <Sparkles size={15} /> REALITY PRO
          </div>
        </div>
      </section>

      <section className="safety section-pad" id="safety">
        <div className="safety-icon"><ShieldCheck size={30} /></div>

        <div>
          <div className="section-kicker">CONNECTION WITH CONTROL</div>
          <h2>
            Your space. <span className="gradient-text">Your choices.</span>
          </h2>
          <p>
            Privacy and safety are part of the foundation.
            Control who sees your stories, who can contact you,
            whether to discover friends through contacts, and
            when to share your location.
          </p>
        </div>

        <a href="#faq" className="text-link">
          Our approach <ArrowRight size={17} />
        </a>
      </section>

      <section className="early-access section-pad" id="early-access">
        <div className="section-kicker">THE NEXT CHAPTER STARTS HERE</div>

        <h2>
          Ready to find<br />
          your <span className="gradient-text">Vibe?</span>
        </h2>

        <p>
          Be among the first to hear when VibeChat is ready.
        </p>

        {submitted ? (
          <p className="form-note">
            Thanks for your interest! The early-access registration
            service is not connected yet.
          </p>
        ) : (
          <form className="waitlist-form" onSubmit={handleSubmit}>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
            />
            <button type="submit">
              Keep me posted <ArrowRight size={17} />
            </button>
          </form>
        )}

        <small className="form-note">
          Early access registration will be activated in a later stage.
        </small>
      </section>

      <section className="faq section-pad" id="faq">
        <div className="section-kicker">A FEW THINGS YOU MAY BE WONDERING</div>
        <h2>Good questions.</h2>

        <div className="faq-list">
          <details>
            <summary>Is VibeChat available to download now?</summary>
            <p>
              Not yet. We are building the first version.
              This page is an early product landing page,
              not a live social network.
            </p>
          </details>

          <details>
            <summary>How will I be able to sign up?</summary>
            <p>
              The planned account options are email registration
              and phone-number registration with verification.
            </p>
          </details>

          <details>
            <summary>Can I find friends who already use VibeChat?</summary>
            <p>
              We plan to offer optional contact discovery,
              friend suggestions and notifications when a
              contact joins, with privacy controls.
            </p>
          </details>

          <details>
            <summary>Who is building VibeChat?</summary>
            <p>
              VibeChat is a project of Ayanfe Innovation Labs Limited.
            </p>
          </details>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-main">
          <a className="brand" href="#home">
            <span className="brand-mark">
              <Crown size={17} />
              <MessageCircle size={23} fill="white" color="white" />
            </span>
            <span>vibe<span className="brand-light">chat</span><i>.</i></span>
          </a>

          <p>Your World. Your Vibe. Your People.</p>

          
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#safety">Safety</a>
            <a href="#faq">FAQ</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} VibeChat. All rights reserved.</span>
          <span>
            Created by <b>Ayanfe Innovation Labs Limited.</b>
          </span>
        </div>
      </footer>
    </main>
  );
}
