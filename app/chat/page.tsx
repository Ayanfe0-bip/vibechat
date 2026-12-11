
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search, Bell, UserRound, UserPlus, MoreHorizontal,
  Camera, MessageCircle, Users, Play, MapPin,
  CirclePlus, X
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const filters = ["Unread", "My AI", "Unreplied", "Stories"];

export default function ChatPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [activeFilter, setActiveFilter] = useState("Unread");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function verify() {
      const supabase = createClient();
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/auth");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("profile_completed")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError || !profile?.profile_completed) {
        router.replace("/profile-setup");
        return;
      }

      if (active) setReady(true);
    }

    verify();
    return () => { active = false; };
  }, [router]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  }

  if (!ready) {
    return (
      <main className="chat-loading">
        <span className="loading-mark">v.</span>
        <p>Opening your chats...</p>
      </main>
    );
  }

  return (
    <main className="vibe-chat">
      <style jsx>{`
        .vibe-chat {
          position: fixed;
          inset: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #080808;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .chat-top {
          min-height: 82px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: max(10px,env(safe-area-inset-top)) 13px 0;
        }

        .top-left,.top-actions {
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .top-icon,.profile-button {
          width: 43px;
          height: 46px;
          flex-shrink: 0;
          border: 0;
          background: transparent;
          color: #f7f7f7;
          display: grid;
          place-items: center;
          position: relative;
        }

        .profile-button {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #171717;
          color: #15d4a1;
        }

        .profile-dot {
          position: absolute;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #ff3159;
          right: 1px;
          top: 2px;
          border: 2px solid #080808;
        }

        .chat-heading {
          flex: 1;
          text-align: center;
          font-size: 21px;
          font-weight: 700;
          letter-spacing: -.4px;
        }

        .chat-filters {
          height: 72px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 25px;
          overflow-x: auto;
          padding: 0 20px;
          border-bottom: 1px solid #242424;
          scrollbar-width: none;
        }

        .chat-filters::-webkit-scrollbar { display: none; }

        .filter-button {
          height: 100%;
          position: relative;
          white-space: nowrap;
          border: 0;
          background: none;
          color: #aaa;
          font-size: 14px;
          font-weight: 700;
          padding: 0 1px;
        }

        .filter-button.active { color: #fff; }

        .filter-button.active:after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 3px;
          border-radius: 4px 4px 0 0;
          background: #fff;
        }

        .filter-count {
          display: inline-grid;
          place-items: center;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          margin-left: 5px;
          border-radius: 20px;
          background: #f5f5f5;
          color: #111;
          font-size: 11px;
        }

        .chat-content {
          flex: 1;
          min-height: 0;
          overflow: auto;
          position: relative;
        }

        .empty-state {
          min-height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 28px 34px 55px;
        }

        .empty-orbit {
          width: 112px;
          height: 112px;
          border: 1px solid #292929;
          border-radius: 50%;
          display: grid;
          place-items: center;
          margin-bottom: 24px;
          background: radial-gradient(circle,#252525 0%,#111 65%);
        }

        .empty-orbit-inner {
          width: 68px;
          height: 68px;
          border-radius: 24px;
          display: grid;
          place-items: center;
          background: #1d1d1d;
          color: #fff;
          transform: rotate(-8deg);
        }

        .empty-state h2 {
          font-size: 21px;
          letter-spacing: -.5px;
          margin: 0 0 9px;
        }

        .empty-state p {
          max-width: 275px;
          color: #929292;
          font-size: 13px;
          line-height: 1.65;
          margin: 0;
        }

        .start-chat {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 23px;
          padding: 13px 20px;
          border: 0;
          border-radius: 30px;
          background: #fff;
          color: #111;
          font-size: 13px;
          font-weight: 800;
        }

        .search-panel {
          padding: 13px 18px;
          border-bottom: 1px solid #252525;
        }

        .search-field {
          height: 44px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 13px;
          border-radius: 13px;
          background: #1b1b1b;
          color: #aaa;
        }

        .search-field input {
          width: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: white;
          font-size: 14px;
        }

        .search-field button {
          border: 0;
          background: none;
          color: #aaa;
          display: grid;
          place-items: center;
        }

        .notice {
          position: absolute;
          z-index: 5;
          left: 50%;
          bottom: 94px;
          transform: translateX(-50%);
          padding: 12px 17px;
          border-radius: 30px;
          background: #252525;
          border: 1px solid #3a3a3a;
          color: #fff;
          font-size: 12px;
          white-space: nowrap;
          box-shadow: 0 8px 30px #0008;
        }

        .compose {
          position: absolute;
          right: 19px;
          bottom: 22px;
          width: 62px;
          height: 62px;
          border: 0;
          border-radius: 50%;
          background: #ffeb00;
          color: #080808;
          display: grid;
          place-items: center;
          box-shadow: 0 8px 24px #0008;
        }

        .bottom-nav {
          height: 78px;
          flex-shrink: 0;
          padding: 8px 12px max(8px,env(safe-area-inset-bottom));
          display: flex;
          align-items: center;
          justify-content: space-around;
          border-top: 1px solid #242424;
          background: #090909;
        }

        .nav-item {
          min-width: 48px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border: 0;
          background: none;
          color: #d9d9d9;
          font-size: 9px;
          text-decoration: none;
          position: relative;
        }

        .nav-item.active { color: #fff; }

        .nav-item.active:after {
          content: "";
          position: absolute;
          bottom: -7px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ff3159;
        }

        .chat-loading {
          position: fixed;
          inset: 0;
          background: #080808;
          color: white;
          display: grid;
          place-content: center;
          text-align: center;
        }

        .loading-mark {
          font-size: 42px;
          font-weight: 900;
          color: #fff;
        }

        .chat-loading p {
          font-size: 12px;
          color: #888;
        }

        @media(min-width:700px) {
          .vibe-chat {
            max-width: 520px;
            left: 50%;
            transform: translateX(-50%);
            border-left: 1px solid #242424;
            border-right: 1px solid #242424;
          }

          .chat-top {
            padding-left: 22px;
            padding-right: 22px;
          }
        }
      `}</style>

      <header className="chat-top">
        <div className="top-left">
          <button
            className="profile-button"
            aria-label="Open profile"
            onClick={() => router.push("/profile-setup")}
          >
            <UserRound size={31} strokeWidth={2.4}/>
            <span className="profile-dot"/>
          </button>

          <button
            className="top-icon"
            aria-label="Search chats"
            onClick={() => setSearchOpen(v => !v)}
          >
            <Search size={27}/>
          </button>
        </div>

        <div className="chat-heading">Chat</div>

        <div className="top-actions">
          <button
            className="top-icon"
            aria-label="Notifications"
            onClick={() => showNotice("Notifications will appear here.")}
          >
            <Bell size={24}/>
          </button>

          <button
            className="top-icon"
            aria-label="Add friends"
            onClick={() => showNotice("Friend discovery is coming soon.")}
          >
            <UserPlus size={25}/>
          </button>

          <button
            className="top-icon"
            aria-label="More options"
            onClick={() => showNotice("More chat options are coming soon.")}
          >
            <MoreHorizontal size={27}/>
          </button>
        </div>
      </header>

      {searchOpen && (
        <div className="search-panel">
          <div className="search-field">
            <Search size={18}/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search friends and chats"
            />
            <button
              onClick={() => {
                setSearch("");
                setSearchOpen(false);
              }}
              aria-label="Close search"
            >
              <X size={18}/>
            </button>
          </div>
        </div>
      )}

      <nav className="chat-filters" aria-label="Chat filters">
        {filters.map(filter => (
          <button
            key={filter}
            className={`filter-button ${activeFilter === filter ? "active" : ""}`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
            {filter === "Unread" && <span className="filter-count">0</span>}
          </button>
        ))}
      </nav>

      <section className="chat-content">
        <div className="empty-state">
          <div className="empty-orbit">
            <div className="empty-orbit-inner">
              <MessageCircle size={31}/>
            </div>
          </div>

          <h2>
            {activeFilter === "My AI"
              ? "Meet your Vibe AI"
              : activeFilter === "Stories"
              ? "Stories from your people"
              : activeFilter === "Unreplied"
              ? "All caught up"
              : "Your chats start here"}
          </h2>

          <p>
            {activeFilter === "My AI"
              ? "Your AI companion space will appear here when it is ready."
              : activeFilter === "Stories"
              ? "When friends share stories, you will find them here."
              : activeFilter === "Unreplied"
              ? "You have no unreplied conversations yet."
              : "Find your friends and start sharing moments, messages and memories."}
          </p>

          <button
            className="start-chat"
            onClick={() => showNotice("Friend search will be connected next.")}
          >
            <CirclePlus size={18}/>
            Find friends
          </button>
        </div>

        <button
          className="compose"
          aria-label="Start a new chat"
          onClick={() => showNotice("New chat creation will be connected next.")}
        >
          <MessageCircle size={27} strokeWidth={2.5}/>
        </button>
      </section>

      {notice && <div className="notice" role="status">{notice}</div>}

      <nav className="bottom-nav" aria-label="Main navigation">
        <button className="nav-item" onClick={() => showNotice("Map is coming soon.")}>
          <MapPin size={25}/>
        </button>

        <Link className="nav-item active" href="/chat">
          <MessageCircle size={27}/>
        </Link>

        <Link className="nav-item" href="/camera">
          <Camera size={29}/>
        </Link>

        <button className="nav-item" onClick={() => showNotice("Friends is coming soon.")}>
          <Users size={27}/>
        </button>

        <button className="nav-item" onClick={() => showNotice("Discover is coming soon.")}>
          <Play size={27}/>
        </button>
      </nav>
    </main>
  );
      }
      
