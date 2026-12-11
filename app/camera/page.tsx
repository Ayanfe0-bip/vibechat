
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  RefreshCw,
  Download,
  X,
  Zap,
  Users,
  MessageCircle,
  Compass,
  Image as ImageIcon,
  Loader2,
  AlertCircle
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

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error
        } = await supabase.auth.getUser();

        if (error || !user) {
          router.replace("/auth");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("profile_completed")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw new Error("We couldn't verify your profile.");
        }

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

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    if (!authorized) return;

    let active = true;

    async function openCamera() {
      setCameraReady(false);
      setCameraError("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Your browser does not support camera access. Open VibeChat in a supported browser using HTTPS."
        );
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
          stream.getTracks().forEach((track) => track.stop());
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
          setCameraError(
            "Camera access was blocked or unavailable. Allow camera permission in your browser settings and try again."
          );
        }
      }
    }

    openCamera();

    return () => {
      active = false;

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [authorized, facingMode]);

  const switchCamera = useCallback(() => {
    setFacingMode((current) =>
      current === "user" ? "environment" : "user"
    );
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

    const photo = canvas.toDataURL("image/jpeg", 0.92);
    setCapturedPhoto(photo);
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

  function closePhoto() {
    setCapturedPhoto("");
  }

  function toggleFlash() {
    const track = streamRef.current?.getVideoTracks()[0];

    if (!track) {
      setFlashEnabled(false);
      return;
    }

    const capabilities = track.getCapabilities() as MediaTrackCapabilities & {
      torch?: boolean;
    };

    if (!capabilities.torch) {
      setCameraError(
        "Flash is not supported by this camera. Try switching cameras."
      );
      return;
    }

    const nextValue = !flashEnabled;

    track
      .applyConstraints({
        advanced: [{ torch: nextValue } as MediaTrackConstraintSet]
      })
      .then(() => setFlashEnabled(nextValue))
      .catch(() => {
        setCameraError("The flash could not be activated.");
      });
  }

  return (
    <main className="vibe-camera">
      <style jsx>{`
        .vibe-camera {
          position: fixed;
          inset: 0;
          overflow: hidden;
          background: #080711;
          color: white;
          font-family: Arial, Helvetica, sans-serif;
        }

        .camera-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          background: #080711;
        }

        .camera-video.front {
          transform: scaleX(-1);
        }

        .camera-shade {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(
            180deg,
            rgba(0,0,0,.62) 0%,
            transparent 25%,
            transparent 65%,
            rgba(0,0,0,.72) 100%
          );
        }

        .camera-header {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: max(18px, env(safe-area-inset-top)) 20px 18px;
        }

        .camera-logo {
          font-size: 22px;
          font-weight: 900;
          letter-spacing: -1.3px;
        }

        .camera-logo span {
          color: #bd8cff;
        }

        .camera-logo i {
          color: #7b61ff;
          font-style: normal;
        }

        .camera-header-actions {
          display: flex;
          gap: 10px;
        }

        .camera-icon-button {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.18);
          border-radius: 50%;
          color: white;
          background: rgba(15,12,28,.48);
          backdrop-filter: blur(15px);
          cursor: pointer;
        }

        .camera-error {
          position: absolute;
          z-index: 4;
          top: 50%;
          left: 24px;
          right: 24px;
          transform: translateY(-50%);
          padding: 24px;
          text-align: center;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 22px;
          background: rgba(15,12,28,.92);
        }

        .camera-error h2 {
          margin: 12px 0 8px;
          font-size: 19px;
        }

        .camera-error p {
          color: #c4bfd2;
          font-size: 13px;
          line-height: 1.6;
        }

        .camera-error button {
          margin-top: 12px;
          padding: 12px 20px;
          border: 0;
          border-radius: 30px;
          color: white;
          background: linear-gradient(100deg,#8b5cf6,#5265ff);
          font-weight: 700;
        }

        .camera-status {
          position: absolute;
          top: 92px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 8px 13px;
          border: 1px solid rgba(255,255,255,.14);
          border-radius: 30px;
          background: rgba(10,8,20,.48);
          color: #eee9f7;
          font-size: 11px;
          white-space: nowrap;
          backdrop-filter: blur(12px);
        }

        .camera-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #6ef0b1;
          box-shadow: 0 0 10px #6ef0b1;
        }

        .camera-controls {
          position: absolute;
          z-index: 3;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 20px 22px max(24px, env(safe-area-inset-bottom));
          background: linear-gradient(transparent,rgba(5,4,12,.78));
        }

        .camera-tools {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 34px;
          margin-bottom: 24px;
        }

        .camera-tool {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: white;
          background: transparent;
          border: 0;
          font-size: 10px;
          cursor: pointer;
        }

        .camera-tool-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 50%;
          background: rgba(255,255,255,.12);
          backdrop-filter: blur(12px);
        }

        .camera-capture-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 40px;
        }

        .camera-side-button {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 50%;
          color: white;
          background: rgba(255,255,255,.13);
          cursor: pointer;
        }

        .camera-shutter {
          width: 76px;
          height: 76px;
          display: grid;
          place-items: center;
          border: 4px solid white;
          border-radius: 50%;
          background: rgba(255,255,255,.2);
          box-shadow: 0 0 0 5px rgba(255,255,255,.15);
          cursor: pointer;
        }

        .camera-shutter-inner {
          width: 57px;
          height: 57px;
          border-radius: 50%;
          background: white;
        }

        .camera-bottom-nav {
          display: flex;
          justify-content: space-around;
          align-items: center;
          margin-top: 28px;
          padding-top: 17px;
          border-top: 1px solid rgba(255,255,255,.13);
        }

        .camera-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          color: rgba(255,255,255,.65);
          font-size: 10px;
          background: transparent;
          border: 0;
        }

        .camera-nav-item.active {
          color: white;
        }

        .camera-nav-item.active svg {
          color: #c6a2ff;
        }

        .photo-preview {
          position: absolute;
          z-index: 10;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: max(20px, env(safe-area-inset-top)) 20px max(24px, env(safe-area-inset-bottom));
          background: #080711;
        }

        .photo-preview img {
          width: 100%;
          height: 75%;
          object-fit: contain;
          margin: auto 0;
        }

        .photo-preview-header,
        .photo-preview-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .photo-preview-actions {
          justify-content: center;
          gap: 14px;
        }

        .photo-action {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 22px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 30px;
          color: white;
          background: rgba(255,255,255,.1);
          font-weight: 700;
          cursor: pointer;
        }

        .photo-action.primary {
          border: 0;
          background: linear-gradient(100deg,#8b5cf6,#5265ff);
        }

        .camera-loader {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          background: #080711;
          z-index: 1;
        }

        @media (min-width: 700px) {
          .camera-header {
            padding-left: 35px;
            padding-right: 35px;
          }

          .camera-controls {
            max-width: 520px;
            left: 50%;
            right: auto;
            width: 100%;
            transform: translateX(-50%);
            background: transparent;
          }
        }
      `}</style>

      <video
        ref={videoRef}
        className={`camera-video ${facingMode === "user" ? "front" : ""}`}
        autoPlay
        playsInline
        muted
      />

      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div className="camera-shade" />

      {!cameraReady && !cameraError && (
        <div className="camera-loader">
          <div style={{ textAlign: "center" }}>
            <Loader2 className="animate-spin" size={32} />
            <p style={{ fontSize: 13, color: "#aaa", marginTop: 12 }}>
              Opening your camera...
            </p>
          </div>
        </div>
      )}

      <header className="camera-header">
        <div className="camera-logo">
          vibe<span>chat</span><i>.</i>
        </div>

        <div className="camera-header-actions">
          <button
            className="camera-icon-button"
            onClick={toggleFlash}
            aria-label="Toggle flash"
            title="Flash"
          >
            <Zap
              size={19}
              fill={flashEnabled ? "#d5b5ff" : "none"}
              color={flashEnabled ? "#d5b5ff" : "white"}
            />
          </button>

          <button
            className="camera-icon-button"
            onClick={() => router.push("/profile-setup")}
            aria-label="Profile"
            title="Profile"
          >
            <Users size={19} />
          </button>
        </div>
      </header>

      {cameraReady && (
        <div className="camera-status">
          <span className="camera-status-dot" />
          CAMERA READY
        </div>
      )}

      {cameraError && (
        <div className="camera-error">
          <AlertCircle size={30} color="#c6a2ff" />
          <h2>Camera unavailable</h2>
          <p>{cameraError}</p>
          <button onClick={() => setFacingMode((current) =>
            current === "user" ? "environment" : "user"
          )}>
            Try another camera
          </button>
        </div>
      )}

      <section className="camera-controls">
        <div className="camera-tools">
          <button className="camera-tool" onClick={() => setCameraError(
            "Filters are coming soon. We're building the VibeChat camera experience."
          )}>
            <span className="camera-tool-icon">
              <Zap size={19} />
            </span>
            Filters
          </button>

          <button className="camera-tool" onClick={() => setCameraError(
            "Your gallery integration is coming soon."
          )}>
            <span className="camera-tool-icon">
              <ImageIcon size={19} />
            </span>
            Gallery
          </button>
        </div>

        <div className="camera-capture-row">
          <button
            className="camera-side-button"
            onClick={switchCamera}
            aria-label="Switch camera"
            title="Switch camera"
          >
            <RefreshCw size={21} />
          </button>

          <button
            className="camera-shutter"
            onClick={capturePhoto}
            disabled={!cameraReady}
            aria-label="Take photo"
            title="Take photo"
          >
            <span className="camera-shutter-inner" />
          </button>

          <button
            className="camera-side-button"
            onClick={() => setCameraError(
              "Video recording will be added in the next camera update."
            )}
            aria-label="Video recording"
            title="Video"
          >
            <Camera size={21} />
          </button>
        </div>

        <nav className="camera-bottom-nav">
          <div className="camera-nav-item">
            <Users size={21} />
            Friends
          </div>

          <div className="camera-nav-item">
            <MessageCircle size={21} />
            Chats
          </div>

          <div className="camera-nav-item active">
            <Camera size={23} />
            Camera
          </div>

          <div className="camera-nav-item">
            <ImageIcon size={21} />
            Stories
          </div>

          <div className="camera-nav-item">
            <Compass size={21} />
            Discover
          </div>
        </nav>
      </section>

      {capturedPhoto && (
        <div className="photo-preview">
          <div className="photo-preview-header">
            <div className="camera-logo">
              vibe<span>chat</span><i>.</i>
            </div>

            <button
              className="camera-icon-button"
              onClick={closePhoto}
              aria-label="Close photo"
            >
              <X size={20} />
            </button>
          </div>

          <img src={capturedPhoto} alt="Your captured VibeChat photo" />

          <div className="photo-preview-actions">
            <button className="photo-action" onClick={closePhoto}>
              Retake
            </button>

            <button
              className="photo-action primary"
              onClick={downloadPhoto}
            >
              <Download size={18} />
              Save photo
            </button>
          </div>
        </div>
      )}
    </main>
  );
  }
            
