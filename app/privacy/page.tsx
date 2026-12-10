
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | VibeChat",
  description:
    "Learn how VibeChat handles account information, privacy, security and personal data."
};

function PolicySection({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{
        color: "#ffffff",
        fontSize: 21,
        marginBottom: 12,
        fontWeight: 700
      }}>
        {title}
      </h2>
      <div style={{
        color: "#b9b5ca",
        fontSize: 14,
        lineHeight: 1.9
      }}>
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "#090816",
      color: "#f8f7ff",
      padding: "30px 18px 70px"
    }}>
      <div style={{
        maxWidth: 850,
        margin: "0 auto"
      }}>
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15,
          flexWrap: "wrap",
          borderBottom: "1px solid rgba(255,255,255,.1)",
          paddingBottom: 22,
          marginBottom: 48
        }}>
          <Link href="/" style={{
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: "-1px"
          }}>
            vibe<span style={{ color: "#a477ff" }}>chat</span>.
          </Link>

          <Link href="/" style={{
            color: "#c4b0ff",
            fontSize: 13
          }}>
            ← Back to VibeChat
          </Link>
        </header>

        <div style={{
          display: "inline-block",
          padding: "8px 13px",
          border: "1px solid #a477ff55",
          borderRadius: 30,
          color: "#c6aaff",
          background: "#a477ff12",
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: 2,
          marginBottom: 18
        }}>
          YOUR PRIVACY MATTERS
        </div>

        <h1 style={{
          fontSize: "clamp(36px, 7vw, 58px)",
          letterSpacing: "-2px",
          lineHeight: 1.1,
          margin: "0 0 16px",
          fontWeight: 800
        }}>
          Privacy Policy
        </h1>

        <p style={{
          color: "#aaa6bd",
          fontSize: 13,
          marginBottom: 35
        }}>
          Effective date: December 10, 2026 · Last updated: December 10, 2026
        </p>

        <div style={{
          padding: 20,
          borderRadius: 16,
          border: "1px solid #a477ff35",
          background: "linear-gradient(135deg,#a477ff12,#377ce812)",
          color: "#d2c9e9",
          fontSize: 14,
          lineHeight: 1.9,
          marginBottom: 38
        }}>
          VibeChat is being developed to help people capture moments,
          communicate and connect. We take privacy seriously. This policy
          explains how information is handled as the platform develops.
          Some planned features described below are not yet available.
        </div>

        <PolicySection title="1. Who we are">
          <p>
            VibeChat is a social communication platform developed and
            operated by Ayanfe Innovation Labs Limited.
          </p>
          <p style={{ marginTop: 12 }}>
            Website:{" "}
            <a href="https://vibechat-alpha.vercel.app"
              style={{ color: "#b99bff" }}>
              https://vibechat-alpha.vercel.app
            </a>
          </p>
            <p style={{ marginTop: 12 }}>
              Privacy enquiries:{" "}
              <a href="mailto:oyebanjioluwasegun128@gmail.com"
                style={{ color: "#b99bff" }}>
                oyebanjioluwasegun128@gmail.com
              </a>
            </p>
        </PolicySection>

        <PolicySection title="2. Information we currently collect">
          <p>
            When you use Google sign-in, Google may share basic account
            information with VibeChat, such as your name, email address
            and profile picture, depending on the permissions granted.
          </p>
          <p style={{ marginTop: 12 }}>
            Our authentication service is provided by Supabase. The
            authentication process may use cookies or similar browser
            storage to maintain your sign-in session.
          </p>
          <p style={{ marginTop: 12 }}>
            Our website is hosted using Vercel. Hosting and security
            infrastructure may process technical information needed to
            deliver and protect the website, such as request and device
            information.
          </p>
          <p style={{ marginTop: 12 }}>
            VibeChat is still under development. We will update this
            policy before introducing additional data collection
            through new features.
          </p>
        </PolicySection>

        <PolicySection title="3. Information future features may collect">
          <p>
            As features become available, VibeChat may process information
            that users choose to provide or permissions they explicitly
            grant. This may include:
          </p>
          <ul style={{ paddingLeft: 22, marginTop: 12 }}>
            <li>Profile details, usernames, biographies and profile images.</li>
            <li>Photos, videos, stories, snaps and messages.</li>
            <li>Voice recordings and call-related information.</li>
            <li>Contacts, only where contact access is introduced and permission is granted.</li>
            <li>Location information, only for location features that users enable.</li>
            <li>Device and usage information needed for security and operation.</li>
          </ul>
          <p style={{ marginTop: 12 }}>
            These are planned categories, not a statement that all these
            features currently exist or collect information.
          </p>
        </PolicySection>

        <PolicySection title="4. How we use information">
          <p>
            Information may be used to:
          </p>
          <ul style={{ paddingLeft: 22, marginTop: 12 }}>
            <li>Create and authenticate accounts.</li>
            <li>Provide the features users request.</li>
            <li>Maintain platform security and prevent abuse.</li>
            <li>Respond to support requests.</li>
            <li>Maintain, troubleshoot and improve the service.</li>
            <li>Meet applicable legal obligations.</li>
          </ul>
        </PolicySection>

        <PolicySection title="5. Google sign-in and third-party services">
          <p>
            If you choose Google sign-in, Google handles its own
            authentication process under Google&apos;s privacy terms.
            VibeChat receives the account information permitted by
            the sign-in permissions you approve.
          </p>
          <p style={{ marginTop: 12 }}>
            We use third-party infrastructure providers, including
            Supabase for authentication and Vercel for website hosting.
            These providers process information as needed to provide
            their services under their applicable terms and privacy
            policies.
          </p>
          <p style={{ marginTop: 12 }}>
            We do not control the independent privacy practices of
            third-party services.
          </p>
        </PolicySection>

        <PolicySection title="6. Sharing and disclosure">
          <p>
            We do not sell your personal information. We may disclose
            information to service providers supporting VibeChat,
            where required by law, or where reasonably necessary to
            protect users, the platform or others from fraud, abuse
            or security threats.
          </p>
          <p style={{ marginTop: 12 }}>
            If the company undergoes a business transfer, information
            may be handled as part of that transaction subject to
            applicable privacy requirements.
          </p>
        </PolicySection>

        <PolicySection title="7. Data security and retention">
          <p>
            We use appropriate technical and organisational measures
            intended to protect information against unauthorised
            access, loss, misuse or disclosure.
          </p>
          <p style={{ marginTop: 12 }}>
            No internet service can guarantee absolute security.
            Information is retained only for as long as reasonably
            necessary for the purposes described in this policy,
            subject to legal and operational requirements.
          </p>
        </PolicySection>

        <PolicySection title="8. Your privacy choices and rights">
          <p>
            Depending on applicable law, you may have rights to:
          </p>
          <ul style={{ paddingLeft: 22, marginTop: 12 }}>
            <li>Request access to personal information held about you.</li>
            <li>Request correction of inaccurate information.</li>
            <li>Request deletion of your personal information.</li>
            <li>Withdraw permissions you previously granted.</li>
            <li>Object to or restrict certain processing where applicable.</li>
          </ul>
          <p style={{ marginTop: 12 }}>
            To make a privacy request, contact us using the email
            address provided in this policy. We may need to verify
            your identity before responding.
          </p>
        </PolicySection>

        <PolicySection title="9. Age requirements">
          <p>
            VibeChat is intended for people aged 15 and above.
            We do not knowingly intend to collect personal information
            from children below the minimum age. If we become aware
            that an underage person has provided personal information,
            we will take appropriate steps to address it.
          </p>
        </PolicySection>

        <PolicySection title="10. International data processing">
          <p>
            Our service providers may process information in countries
            other than the country where you live. Where this happens,
            we will take steps required by applicable law to protect
            personal information.
          </p>
        </PolicySection>

        <PolicySection title="11. Changes to this policy">
          <p>
            We may update this policy as VibeChat develops, as new
            features become available or when legal requirements change.
            The updated version will be published on this page with
            a revised effective or last-updated date.
          </p>
        </PolicySection>

        <PolicySection title="12. Contact us">
          <p>
            Questions, complaints or requests about this Privacy
            Policy can be sent to:
          </p>
          <p style={{ marginTop: 12 }}>
            <strong style={{ color: "#ffffff" }}>
              Ayanfe Innovation Labs Limited
            </strong>
          </p>
          <p>
            Email:{" "}
            <a href="mailto:oyebanjioluwasegun128@gmail.com"
              style={{ color: "#b99bff" }}>
              oyebanjioluwasegun128@gmail.com
            </a>
          </p>
        </PolicySection>

        <footer style={{
          borderTop: "1px solid rgba(255,255,255,.1)",
          paddingTop: 25,
          marginTop: 45,
          color: "#817b99",
          fontSize: 11,
          lineHeight: 1.8
        }}>
          © 2026 VibeChat. Created by Ayanfe Innovation Labs Limited.
          <br />
          <Link href="/" style={{ color: "#b99bff" }}>
            Return to VibeChat
          </Link>
        </footer>
      </div>
    </main>
  );
      }
