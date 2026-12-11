import React, { useEffect, useRef, useState } from "react";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { getPageAssets, getSanityImageUrl } from "../lib/sanity";
import { OFFICE_VIDEO } from "../lib/office";

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const ROUND_BUTTON =
  "w-11 h-11 shrink-0 flex items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm border border-white/30 hover:bg-white/25 transition-colors cursor-pointer";

// Player do vídeo da página "O Escritório": o mesmo vídeo do topo da home.
// Começa sem som (navegadores só tocam sozinhos vídeos mudos);
// o botão "Ativar áudio" liga o som do próprio vídeo.
export default function OfficeVideo() {
  const [src, setSrc] = useState(OFFICE_VIDEO);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);

  useEffect(() => {
    getPageAssets().then((assets) => {
      const custom = (assets as { heroVideo?: string } | null)?.heroVideo;
      if (custom) setSrc(getSanityImageUrl(custom));
    });
  }, []);

  // Toca sozinho (sem som) quando aparece na tela e pausa ao sair dela,
  // a menos que a pessoa tenha pausado ou peça menos movimento no sistema.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduce.matches && !userPaused.current) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    if (!el.muted) {
      el.volume = 1;
      userPaused.current = false;
      if (el.paused) el.play().catch(() => {});
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = videoRef.current;
    if (!el || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    el.currentTime = ((e.clientX - rect.left) / rect.width) * duration;
  };

  const fullscreen = () => {
    const box = boxRef.current;
    if (!box) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else box.requestFullscreen?.().catch(() => {});
  };

  if (failed) return null;

  return (
    <div ref={boxRef} className="relative aspect-[1920/1014] overflow-hidden bg-gdr-gray">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Vídeo do escritório"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onError={() => setFailed(true)}
      />

      {/* Clique no vídeo pausa ou retoma */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
        className="absolute inset-0 w-full h-full cursor-pointer"
      />

      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-gdr-dark/80 to-transparent pointer-events-none" />

      <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 flex items-center gap-3 text-white">
        <button type="button" onClick={togglePlay} aria-label={playing ? "Pausar" : "Reproduzir"} className={ROUND_BUTTON}>
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        {muted ? (
          <button
            type="button"
            onClick={toggleMute}
            className="shrink-0 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-gdr-beige text-gdr-dark text-[11px] uppercase tracking-widest font-semibold hover:bg-white transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            Ativar áudio
          </button>
        ) : (
          <button type="button" onClick={toggleMute} aria-label="Desativar áudio" className={ROUND_BUTTON}>
            <VolumeX className="w-4 h-4" />
          </button>
        )}

        <span className="hidden sm:block text-[11px] tabular-nums text-white/85 w-20 shrink-0">
          {formatTime(time)} / {formatTime(duration)}
        </span>

        <div
          role="slider"
          aria-label="Posição do vídeo"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onClick={seek}
          className="relative flex-1 h-4 flex items-center cursor-pointer"
        >
          <div className="w-full h-1 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full bg-gdr-beige"
              style={{ width: duration ? `${Math.min(100, (time / duration) * 100)}%` : "0%" }}
            />
          </div>
        </div>

        <button type="button" onClick={fullscreen} aria-label="Tela cheia" className={ROUND_BUTTON}>
          <Maximize className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
