import React, { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { getPageAssets, getSanityImageUrl } from "../lib/sanity";
import { OFFICE_DOCUMENTARY_ID, OFFICE_VIDEO } from "../lib/office";

// O documentário no YouTube tem uma moldura preta gravada no próprio vídeo.
// O player é ampliado um pouco dentro da caixa para cortar essa moldura.
const CROP_SCALE = 1.1;

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeApi: Promise<any> | null = null;
function loadYouTubeApi(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeApi) return youtubeApi;
  youtubeApi = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
  return youtubeApi;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const ROUND_BUTTON =
  "w-11 h-11 flex items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm border border-white/30 hover:bg-white/25 transition-colors cursor-pointer";

// Vídeo da página "O Escritório". Começa com o trecho sem som (o mesmo da home);
// "Ativar áudio" troca pelo documentário completo, com som e controles próprios.
export default function OfficeVideo() {
  const [clip, setClip] = useState(OFFICE_VIDEO);
  const [clipFailed, setClipFailed] = useState(false);
  const [clipPlaying, setClipPlaying] = useState(false);
  const [withAudio, setWithAudio] = useState(false);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const boxRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLVideoElement>(null);
  const playerHost = useRef<HTMLDivElement>(null);
  const player = useRef<any>(null);
  const userPaused = useRef(false);

  useEffect(() => {
    getPageAssets().then((assets) => {
      const custom = (assets as { heroVideo?: string } | null)?.heroVideo;
      if (custom) setClip(getSanityImageUrl(custom));
    });
  }, []);

  // O trecho sem som só toca quando aparece na tela, e fica parado
  // para quem pediu menos movimento no sistema.
  useEffect(() => {
    const el = clipRef.current;
    if (!el || withAudio) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduce.matches && !userPaused.current) el.play().catch(() => {});
        else if (!entry.isIntersecting) el.pause();
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [clip, withAudio]);

  // Documentário com som: cria o player do YouTube sem os controles dele.
  useEffect(() => {
    if (!withAudio) return;
    let cancelled = false;
    let timer: number | undefined;
    loadYouTubeApi().then((YT) => {
      const host = playerHost.current;
      if (cancelled || !host) return;
      // O YouTube troca este elemento pelo iframe; fica fora do controle do React.
      const target = document.createElement("div");
      host.appendChild(target);
      player.current = new YT.Player(target, {
        host: "https://www.youtube-nocookie.com",
        videoId: OFFICE_DOCUMENTARY_ID,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, disablekb: 1 },
        events: {
          onReady: (e: any) => {
            e.target.unMute();
            e.target.setVolume(100);
            e.target.playVideo();
            setDuration(e.target.getDuration() || 0);
          },
          onStateChange: (e: any) => {
            setPlaying(e.data === YT.PlayerState.PLAYING);
            if (e.data === YT.PlayerState.PLAYING) setDuration(e.target.getDuration() || 0);
          },
        },
      });
      timer = window.setInterval(() => {
        const p = player.current;
        if (p?.getCurrentTime) {
          setTime(p.getCurrentTime());
          setMuted(Boolean(p.isMuted?.()));
        }
      }, 500);
    });
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
      player.current?.destroy?.();
      player.current = null;
      if (playerHost.current) playerHost.current.innerHTML = "";
    };
  }, [withAudio]);

  const toggleClip = () => {
    const el = clipRef.current;
    if (!el) return;
    if (el.paused) {
      userPaused.current = false;
      el.play().catch(() => {});
    } else {
      userPaused.current = true;
      el.pause();
    }
  };

  const togglePlayer = () => {
    const p = player.current;
    if (!p?.getPlayerState) return;
    if (playing) p.pauseVideo();
    else p.playVideo();
  };

  const toggleMute = () => {
    const p = player.current;
    if (!p?.isMuted) return;
    if (p.isMuted()) p.unMute();
    else p.mute();
    setMuted(!muted);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const p = player.current;
    if (!p?.seekTo || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const target = ((e.clientX - rect.left) / rect.width) * duration;
    p.seekTo(target, true);
    setTime(target);
  };

  const fullscreen = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else box.requestFullscreen?.().catch(() => {});
  }, []);

  return (
    <div ref={boxRef} className="relative aspect-video overflow-hidden bg-gdr-gray">
      {withAudio ? (
        <>
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ transform: `scale(${CROP_SCALE})` }}
            aria-hidden="true"
          >
            <div ref={playerHost} className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full" />
          </div>
          {/* Clique no vídeo pausa ou retoma */}
          <button
            type="button"
            onClick={togglePlayer}
            aria-label={playing ? "Pausar documentário" : "Reproduzir documentário"}
            className="absolute inset-0 w-full h-full cursor-pointer"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-gdr-dark/80 to-transparent pointer-events-none" />
          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 flex items-center gap-3 text-white">
            <button type="button" onClick={togglePlayer} aria-label={playing ? "Pausar" : "Reproduzir"} className={ROUND_BUTTON}>
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button type="button" onClick={toggleMute} aria-label={muted ? "Ativar áudio" : "Desativar áudio"} className={ROUND_BUTTON}>
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <span className="text-[11px] tabular-nums text-white/85 w-24 shrink-0">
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
              className="relative flex-1 h-4 flex items-center cursor-pointer group"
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
        </>
      ) : (
        <>
          {clipFailed ? (
            <img
              src={`https://i.ytimg.com/vi/${OFFICE_DOCUMENTARY_ID}/hqdefault.jpg`}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: `scale(${CROP_SCALE})` }}
            />
          ) : (
            <video
              ref={clipRef}
              className="absolute inset-0 w-full h-full object-cover"
              src={clip}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Vídeo do escritório, sem som"
              onPlay={() => setClipPlaying(true)}
              onPause={() => setClipPlaying(false)}
              onError={() => setClipFailed(true)}
            />
          )}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-gdr-dark/80 to-transparent pointer-events-none" />
          <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 flex items-center gap-3">
            {!clipFailed && (
              <button
                type="button"
                onClick={toggleClip}
                aria-label={clipPlaying ? "Pausar vídeo" : "Reproduzir vídeo"}
                className={ROUND_BUTTON}
              >
                {clipPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setWithAudio(true)}
              className="group inline-flex items-center gap-2 h-11 px-5 rounded-full bg-gdr-beige text-gdr-dark text-[11px] uppercase tracking-widest font-semibold hover:bg-white transition-colors cursor-pointer"
            >
              <VolumeX className="w-4 h-4 group-hover:hidden" />
              <Volume2 className="w-4 h-4 hidden group-hover:block" />
              Ativar áudio
            </button>
          </div>
        </>
      )}
    </div>
  );
}
