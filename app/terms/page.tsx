
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | VibeChat",
  description:
    "Read the terms and conditions governing the use of VibeChat.",
};

const sections = [
  {
    title: "1. Acceptance of these terms",
    content: (
      <p>
        By accessing or using VibeChat, you agree to these Terms of Service
        and our Privacy Policy. If you do not agree, please do not use the
        platform.
      </p>
    ),
  },
  {
    title: "2. About VibeChat",
    content: (
      <p>
        VibeChat is a social communication platform developed by Ayanfe
        Innovation Labs Limited. Its features are being introduced in stages.
        Some features described in our product plans may not yet be available.
      </p>
    ),
  },
  {
    title: "3. Eligibility and accounts",
    content: (
      <>
        <p>
          VibeChat is intended for people aged 15 and above. You must provide
          accurate information when creating an account and keep your login
          credentials secure.
        </p>
        <p>
          You are responsible for activity carried out through your account.
          Do not impersonate another person or create accounts for fraudulent
          purposes.
        </p>
      </>
    ),
  },
  {
    title: "4. Acceptable use",
    content: (
      <>
        <p>You agree not to use VibeChat to:</p>
        <ul>
          <li>Harass, threaten, bully or intimidate other people.</li>
          <li>Share unlawful, exploitative or harmful material.</li>
          <li>Commit fraud, impersonation or identity theft.</li>
          <li>Distribute spam, malware or deceptive links.</li>
          <li>Attempt to hack, disrupt or abuse the platform.</li>
          <li>Violate another person&apos;s privacy or intellectual property.</li>
          <li>Manipulate platform scores or engagement through artificial activity.</li>
        </ul>
      </>
    ),
  },
  {
    title: "5. User content and permissions",
    content: (
      <>
        <p>
          You retain ownership of content you create and submit to VibeChat,
          subject to rights you may have granted to others.
        </p>
        <p>
          When you submit content to a feature, you grant VibeChat permission
          to host, store, process and display that content as reasonably
          necessary to operate that feature and provide the service.
        </p>
        <p>
          You must have the rights and permissions needed to upload or share
          content. Do not share another person&apos;s private images, recordings
          or information without appropriate permission.
        </p>
      </>
    ),
  },
  {
    title: "6. Privacy and personal information",
    content: (
      <p>
        Our collection and use of personal information is explained in our
        Privacy Policy. By using VibeChat, you acknowledge that information
        will be handled as described there and under applicable law.
      </p>
    ),
  },
  {
    title: "7. Safety, reporting and blocking",
    content: (
      <p>
        Users should treat one another respectfully. Where safety tools such
        as reporting and blocking are available, users should use them to
        address abuse. We may investigate reports and take appropriate action
        under these terms and applicable law.
      </p>
    ),
  },
  {
    title: "8. Intellectual property",
    content: (
      <p>
        VibeChat&apos;s name, branding, logos, software, designs and other platform
        materials belong to Ayanfe Innovation Labs Limited or its licensors,
        unless otherwise stated. You may not copy, distribute or commercially
        exploit these materials without permission.
      </p>
    ),
  },
  {
    title: "9. Service availability and changes",
    content: (
      <p>
        VibeChat is under development. Features may change, be temporarily
        unavailable or be discontinued as the platform evolves. We will make
        reasonable efforts to maintain the service, but uninterrupted
        availability is not guaranteed.
      </p>
    ),
  },
  {
    title: "10. Account suspension and termination",
    content: (
      <p>
        We may restrict, suspend or terminate accounts where reasonably
        necessary to address serious violations, security threats, unlawful
        activity or risks to other users or the platform. Where appropriate,
        we will provide notice or an opportunity to address the issue.
      </p>
    ),
  },
  {
    title: "11. Disclaimers and limitation",
    content: (
      <p>
        To the extent permitted by applicable law, VibeChat is provided on an
        as-available basis. We do not guarantee that the service will always
        be secure, uninterrupted or error-free. Nothing in these terms
        excludes rights or remedies that cannot legally be excluded.
      </p>
    ),
  },
  {
    title: "12. Changes to these terms",
    content: (
      <p>
        We may update these terms as VibeChat develops or when legal
        requirements change. Updated terms will be published on this page
        with a revised effective date. Continued use after changes take
        effect means you accept the updated terms, to the extent permitted
        by law.
      </p>
    ),
  },
  {
    title: "13. Contact us",
    content: (
      <>
        <p>
          For questions about these Terms of Service, contact:
        </p>
        <p>
          <strong style={{ color: "#ffffff" }}>
            Ayanfe Innovation Labs Limited
          </strong>
        </p>
        <p>
          Email:{" "}
          <a href="mailto:oyebanjioluwasegun128@gmail.com">
            oyebanjioluwasegun128@gmail.com
          </a>
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090816",
        color: "#f8f7ff",
        padding: "30px 18px 70px",
      }}
    >
      <div style={{ maxWidth: 850, margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 15,
            flexWrap: "wrap",
            borderBottom: "1px solid rgba(255,255,255,.1)",
            paddingBottom: 22,
            marginBottom: 48,
          }}
        >
          <Link
            href="/"
            style={{
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: "-1px",
            }}
          >
            vibe<span style={{ color: "#a477ff" }}>chat</span>.
          </Link>
          <Link href="/" style={{ color: "#c4b0ff", fontSize: 13 }}>
            ← Back to VibeChat
          </Link>
        </header>

        <div
          style={{
            display: "inline-block",
            padding: "8px 13px",
            border: "1px solid #a477ff55",
            borderRadius: 30,
            color: "#c6aaff",
            background: "#a477ff12",
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 2,
            marginBottom: 18,
          }}
        >
          TERMS AND CONDITIONS
        </div>

        <h1
          style={{
            fontSize: "clamp(36px, 7vw, 58px)",
            letterSpacing: "-2px",
            lineHeight: 1.1,
            margin: "0 0 16px",
            fontWeight: 800,
          }}
        >
          Terms of Service
        </h1>

        <p
          style={{
            color: "#aaa6bd",
            fontSize: 13,
            marginBottom: 35,
          }}
        >
          Effective date: December 11, 2026 · Last updated: December 11, 2026
        </p>

        <div
          style={{
            padding: 20,
            borderRadius: 16,
            border: "1px solid #a477ff35",
            background: "linear-gradient(135deg,#a477ff12,#377ce812)",
            color: "#d2c9e9",
            fontSize: 14,
            lineHeight: 1.9,
            marginBottom: 38,
          }}
        >
          Please read these terms carefully before using VibeChat. They
          explain the basic rules, responsibilities and conditions that
          apply when using our platform.
        </div>

        {sections.map((section) => (
          <section
            key={section.title}
            style={{ marginBottom: 32 }}
          >
            <h2
              style={{
                color: "#ffffff",
                fontSize: 21,
                marginBottom: 12,
                fontWeight: 700,
              }}
            >
              {section.title}
            </h2>
            <div
              style={{
                color: "#b9b5ca",
                fontSize: 14,
                lineHeight: 1.9,
              }}
            >
              {section.content}
            </div>
          </section>
        ))}

        <footer
          style={{
            borderTop: "1px solid rgba(255,255,255,.1)",
            paddingTop: 25,
            marginTop: 45,
            color: "#817b99",
            fontSize: 11,
            lineHeight: 1.8,
          }}
        >
          © 2026 VibeChat. Created by Ayanfe Innovation Labs Limited.
          <br />
          <Link href="/" style={{ color: "#b99bff" }}>
            Return to VibeChat
          </Link>
          {" · "}
          <Link href="/privacy" style={{ color: "#b99bff" }}>
            Privacy Policy
          </Link>
        </footer>
      </div>
    </main>
  );
}
