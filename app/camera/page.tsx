
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Camera, RefreshCw, Download, X, Zap, Users,
  MessageCircle, MapPin, Image as ImageIcon,
  Loader2, AlertCircle, Search, Bell, UserPlus,
  Music2, SlidersHorizontal, ChevronDown,
  Sparkles, Gamepad2, Play, Maximize2
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function CameraPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [authorized, setAuthorized] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState("");
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [notice, setNotice] = useState("");

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  }

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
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

        if (profileError) throw new Error("We couldn't verify your profile.");

        if (!profile?.profile_completed) {
          router.replace("/profile-setup");
          return;
        }

        if (active) setAuthorized(true);
      } catch (error) {
        if (active) {
          setCameraError(
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again."
          );
        }
      }
    }

    checkUser();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function openCamera() {
      setCameraReady(false);
      setCameraError("");
      setFlashEnabled(false);

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Your browser does not support camera access. Open VibeChat using HTTPS.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }
        });

        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (active) setCameraReady(true);
      } catch {
        if (active) {
          setCameraError("Camera access was blocked or unavailable. Allow camera permission and try again.");
        }
      }
    }

    openCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [authorized, facingMode]);

  const switchCamera = useCallback(() => {
    setFacingMode(current => current === "user" ? "environment" : "user");
  }, []);

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    if (!context) return;

    if (facingMode === "user") {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedPhoto(canvas.toDataURL("image/jpeg", 0.92));
  }

  function downloadPhoto() {
    if (!capturedPhoto) return;

    const link = document.createElement("a");
    link.href = capturedPhoto;
    link.download = `vibechat-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function toggleFlash() {
    const track = streamRef.current?.getVideoTracks()[0];

    if (!track) return;

    const capabilities = track.getCapabilities() as MediaTrackCapabilities & {
      torch?: boolean;
    };

    if (!capabilities.torch) {
      showNotice("Flash is not supported by this camera.");
      return;
    }

    const next = !flashEnabled;

    track.applyConstraints({
      advanced: [{ torch: next } as MediaTrackConstraintSet]
    }).then(() => setFlashEnabled(next)).catch(() => {
      showNotice("Flash could not be activated.");
    });
  }

  if (!authorized && !cameraError) {
    return (
      <main className="loading-screen">
        <span>v.</span>
        <p>Preparing your VibeChat camera...</p>
      </main>
    );
  }

  return (
    <main className="vibe-camera">
      <style jsx>{`
        .vibe-camera {
          position: fixed;
          inset: 0;
          display: flex;
          flex-direction: column;
          background: #000;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }

        .camera-stage {
          position: relative;
          flex: 1;
          min-height: 0;
          margin: 0;
          overflow: hidden;
          border-radius: 25px;
          background: #050505;
        }

        .camera-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          background: #050505;
        }

        .camera-video.front { transform: scaleX(-1); }

        .camera-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: max(15px,env(safe-area-inset-top)) 13px 12px;
        }

        .top-left,.top-right {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .camera-icon {
          width: 43px;
          height: 45px;
          border: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: transparent;
          color: white;
        }

        .profile-icon {
          width: 49px;
          height: 49px;
          border-radius: 50%;
          background: #171717;
          color: #16d7a4;
          position: relative;
        }

        .red-dot {
          position: absolute;
          width: 11px;
          height: 11px;
          border-radius: 50%;
          background: #ff3159;
          right: 0;
          top: 0;
          border: 2px solid #080808;
        }

        .badge-count {
          position: absolute;
          top: -1px;
          right: -2px;
          min-width: 19px;
          height: 19px;
          display: grid;
          place-items: center;
          padding: 0 4px;
          border-radius: 20px;
          background: #ff3159;
          color: white;
          font-size: 10px;
          font-weight: 800;
        }

        .side-tools {
          position: absolute;
          z-index: 3;
          top: 78px;
          right: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 17px;
        }

        .side-tool {
          width: 42px;
          height: 42px;
          border: 0;
          background: transparent;
          color: white;
          display: grid;
          place-items: center;
        }

        .side-tool.active { color: #ffeb00; }

        .camera-loading {
          position: absolute;
          inset: 0;
          z-index: 1;
          display: grid;
          place-items: center;
          background: #050505;
          color: white;
        }

        .camera-error {
          position: absolute;
          z-index: 5;
          left: 20px;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          padding: 24px;
          text-align: center;
          border: 1px solid #333;
          border-radius: 22px;
          background: #151515;
        }

        .camera-error h2 { font-size: 19px; margin: 12px 0 8px; }
        .camera-error p { color: #bbb; font-size: 13px; line-height: 1.6; }
        .camera-error button {
          padding: 12px 19px;
          margin-top: 12px;
          border: 0;
          border-radius: 30px;
          background: white;
          color: black;
          font-weight: 700;
        }

        .capture-area {
          position: absolute;
          z-index: 3;
          bottom: 12px;
          left: 0;
          right: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          padding: 0 13px;
        }

        .capture-row {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
        }

        .shortcut {
          width: 74px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          border: 0;
          background: transparent;
          color: white;
          font-size: 11px;
        }

        .shortcut-icon {
          height: 42px;
          display: grid;
          place-items: center;
        }

        .ai-mark {
          font-size: 27px;
          font-weight: 800;
          letter-spacing: -2px;
        }

        .ai-mark sup { font-size: 13px; }

        .shutter {
          width: 86px;
          height: 86px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 5px solid white;
          border-radius: 50%;
          background: transparent;
          margin: 0 5px;
        }

        .shutter:after {
          content: "";
          width: 70px;
          height: 70px;
          border-radius: 50%;
          background: white;
        }

        .gallery-picks {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .gallery-pick {
          width: 72px;
          height: 72px;
          overflow: hidden;
          border: 2px solid rgba(255,255,255,.55);
          border-radius: 50%;
          background: #242424;
          color: white;
          display: grid;
          place-items: center;
          font-size: 10px;
        }

        .gallery-pick img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .bottom-nav {
          height: 75px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 4px 10px max(5px,env(safe-area-inset-bottom));
          background: #050505;
          border-top: 1px solid #171717;
        }

        .nav-item {
          min-width: 49px;
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          border: 0;
          background: transparent;
          color: #ddd;
          text-decoration: none;
          font-size: 9px;
        }

        .nav-item.active { color: white; }

        .nav-dot {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          right: 2px;
          top: 0;
          background: #ff3159;
        }

        .notice {
          position: absolute;
          z-index: 12;
          left: 50%;
          bottom: 91px;
          transform: translateX(-50%);
          padding: 12px 17px;
          border-radius: 30px;
          background: #252525;
          border: 1px solid #444;
          color: white;
          font-size: 12px;
          white-space: nowrap;
        }

        .photo-preview {
          position: absolute;
          z-index: 10;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: max(20px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));
          background: #080808;
        }

        .photo-preview img {
          width: 100%;
          height: 75%;
          object-fit: contain;
          margin: auto 0;
        }

        .preview-actions {
          display: flex;
          justify-content: center;
          gap: 14px;
        }

        .photo-action {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 22px;
          border: 1px solid #444;
          border-radius: 30px;
          color: white;
          background: #222;
          font-weight: 700;
        }

        .photo-action.primary {
          background: white;
          color: black;
          border: 0;
        }

        .loading-screen {
          position: fixed;
          inset: 0;
          display: grid;
          place-content: center;
          text-align: center;
          background: black;
          color: white;
        }

        .loading-screen span { font-size: 42px; font-weight: 900; }
        .loading-screen p { font-size: 12px; color: #888; }

        @media(min-width:700px) {
          .vibe-camera {
            max-width: 520px;
            left: 50%;
            transform: translateX(-50%);
            border-left: 1px solid #222;
            border-right: 1px solid #222;
          }
        }
      `}</style>

      <section className="camera-stage">
        <video
          ref={videoRef}
          className={`camera-video ${facingMode === "user" ? "front" : ""}`}
          autoPlay
          playsInline
          muted
        />

        <canvas ref={canvasRef} style={{ display: "none" }}/>

        {!cameraReady && !cameraError && (
          <div className="camera-loading">
            <div style={{ textAlign: "center" }}>
              <Loader2 className="animate-spin" size={30}/>
              <p style={{ color: "#aaa", fontSize: 12 }}>Opening camera...</p>
            </div>
          </div>
        )}

        <header className="camera-top">
          <div className="top-left">
            <button className="camera-icon profile-icon" onClick={() => router.push("/profile-setup")} aria-label="Profile">
              <Users size={30}/>
              <span className="red-dot"/>
            </button>
            <button className="camera-icon" onClick={() => showNotice("Search is coming soon.")} aria-label="Search">
              <Search size={28}/>
            </button>
          </div>

          <div className="top-right">
            <button className="camera-icon" onClick={() => showNotice("Notifications are coming soon.")} aria-label="Notifications">
              <Bell size={27}/>
            </button>
            <button className="camera-icon" onClick={() => showNotice("Friend discovery is coming soon.")} aria-label="Add friends">
              <UserPlus size={29}/>
              <span className="badge-count">9</span>
            </button>
            <button className="camera-icon" onClick={switchCamera} aria-label="Switch camera">
              <RefreshCw size={25}/>
            </button>
          </div>
        </header>

        <aside className="side-tools">
          <button className={`side-tool ${flashEnabled ? "active" : ""}`} onClick={toggleFlash} aria-label="Flash">
            <Zap size={26}/>
          </button>
          <button className="side-tool" onClick={() => showNotice("Music selection is coming soon.")} aria-label="Music">
            <Music2 size={27}/>
          </button>
          <button className="side-tool" onClick={() => showNotice("Camera effects are coming soon.")} aria-label="Camera effects">
            <SlidersHorizontal size={26}/>
          </button>
          <button className="side-tool" onClick={() => showNotice("More camera tools are coming soon.")} aria-label="More tools">
            <ChevronDown size={29}/>
          </button>
        </aside>

        {cameraError && (
          <div className="camera-error">
            <AlertCircle size={30}/>
            <h2>Camera unavailable</h2>
            <p>{cameraError}</p>
            <button onClick={() => {
              setCameraError("");
              setFacingMode(current => current === "user" ? "environment" : "user");
            }}>
              Try again
            </button>
          </div>
        )}

        <div className="capture-area">
          <div className="capture-row">
            <button className="shortcut" onClick={() => showNotice("Vibe AI camera tools are coming soon.")}>
              <span className="shortcut-icon ai-mark">Ai<sup>✦</sup></span>
              AI
            </button>

            <button className="shortcut" onClick={() => showNotice("Your saved memories will appear here.")}>
              <span className="shortcut-icon"><ImageIcon size={34}/></span>
              Memories
            </button>

            <button className="shutter" onClick={capturePhoto} disabled={!cameraReady} aria-label="Take photo"/>

            <button className="gallery-pick" onClick={() => showNotice("Gallery access is coming soon.")} aria-label="Gallery">
              <Sparkles size={22}/>
            </button>

            <button className="gallery-pick" onClick={() => showNotice("Gallery access is coming soon.")} aria-label="Gallery">
              <ImageIcon size={22}/>
            </button>
          </div>
        </div>
      </section>

      <nav className="bottom-nav" aria-label="Main navigation">
        <button className="nav-item" onClick={() => showNotice("Vibe Map is coming soon.")}>
          <MapPin size={25}/>
        </button>

        <Link className="nav-item" href="/chat">
          <MessageCircle size={27}/>
        </Link>

        <button className="nav-item active" aria-label="Camera">
          <Camera size={29}/>
        </button>

        <button className="nav-item" onClick={() => showNotice("Friends is coming soon.")}>
          <Users size={27}/>
          <span className="nav-dot"/>
        </button>

        <button className="nav-item" onClick={() => showNotice("Discover is coming soon.")}>
          <Play size={27}/>
          <span className="nav-dot"/>
        </button>
      </nav>

      {notice && <div className="notice" role="status">{notice}</div>}

      {capturedPhoto && (
        <div className="photo-preview">
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button className="camera-icon" onClick={() => setCapturedPhoto("")} aria-label="Close preview">
              <X size={23}/>
            </button>
          </div>

          <img src={capturedPhoto} alt="Captured VibeChat photo"/>

          <div className="preview-actions">
            <button className="photo-action" onClick={() => setCapturedPhoto("")}>Retake</button>
            <button className="photo-action primary" onClick={downloadPhoto}>
              <Download size={18}/> Save photo
            </button>
          </div>
        </div>
      )}
    </main>
  );
      }
        
