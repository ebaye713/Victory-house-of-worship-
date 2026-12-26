import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Pause, Play, Volume2, X } from 'lucide-react';
import type { SermonItem } from '../../data/content';
import { buildWhatsAppUrl, siteConfig } from '../../data/siteConfig';

interface AudioPlayerProps {
  sermon: SermonItem;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioPlayer({ sermon, onClose }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [errorMsg, setErrorMsg] = useState('');

  const hasSource = Boolean(sermon.audioUrl.trim());

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg('');
  }, [sermon.id]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !hasSource) return;
    try {
      if (el.paused) {
        await el.play();
        setIsPlaying(true);
      } else {
        el.pause();
        setIsPlaying(false);
      }
    } catch {
      setErrorMsg('Unable to start audio playback in this browser.');
      setIsPlaying(false);
    }
  };

  const handleSeek = (event: ChangeEvent<HTMLInputElement>) => {
    const el = audioRef.current;
    if (!el || !hasSource) return;
    const nextTime = Number(event.target.value);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleVolume = (event: ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number(event.target.value);
    setVolume(nextVol);
    if (audioRef.current) audioRef.current.volume = nextVol;
  };

  const whatsappRequest = buildWhatsAppUrl(
    `Hello ${siteConfig.name}, I would like to request the audio recording for "${sermon.title}".`,
  );

  return (
    <div
      role="region"
      aria-label={`Audio player for ${sermon.title}`}
      className="fixed bottom-0 left-0 right-0 z-[55] border-t border-[#C9A45C]/30 bg-[#070B14]/95 px-4 py-3 text-[#F7F5F0] backdrop-blur-xl md:px-8"
    >
      {hasSource && (
        <audio
          ref={audioRef}
          src={sermon.audioUrl}
          preload="metadata"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            setErrorMsg('Audio file could not be loaded.');
            setIsPlaying(false);
          }}
        />
      )}

      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!hasSource}
            aria-label={isPlaying ? 'Pause sermon audio' : 'Play sermon audio'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/65 text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <p className="truncate font-display text-sm font-semibold text-white">
                {sermon.title}
              </p>
              <div aria-hidden="true" className="flex h-3.5 shrink-0 items-end gap-[2px]">
                <span className={`w-[2px] origin-bottom bg-[#C9A45C] ${isPlaying ? 'h-full eq-bar-1' : 'h-1.5 opacity-45'}`} />
                <span className={`w-[2px] origin-bottom bg-[#E2C685] ${isPlaying ? 'h-full eq-bar-2' : 'h-2.5 opacity-45'}`} />
                <span className={`w-[2px] origin-bottom bg-[#C9A45C] ${isPlaying ? 'h-full eq-bar-3' : 'h-1.5 opacity-45'}`} />
                <span className={`w-[2px] origin-bottom bg-[#E2C685] ${isPlaying ? 'h-full eq-bar-4' : 'h-2 opacity-45'}`} />
              </div>
            </div>
            <p className="truncate text-xs text-white/60">
              {sermon.speaker} · {sermon.datePlaceholder}
            </p>
          </div>
        </div>

        {hasSource ? (
          <div className="flex flex-1 items-center gap-3 md:max-w-md">
            <span className="w-10 text-right text-xs tabular-nums text-white/60">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              aria-label="Seek audio position"
              className="h-1 flex-1 cursor-pointer accent-white"
            />
            <span className="w-10 text-xs tabular-nums text-white/60">
              {formatTime(duration)}
            </span>
            <Volume2 className="hidden h-4 w-4 shrink-0 text-white/60 sm:block" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={handleVolume}
              aria-label="Audio volume"
              className="hidden h-1 w-20 cursor-pointer accent-white sm:block"
            />
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3 text-xs text-white/75">
            <span>[AUDIO FILE URL NEEDED — add MP3 link in src/data/content.ts]</span>
            <a
              href={whatsappRequest}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap rounded-full border border-[#C9A45C]/45 px-4 py-1.5 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
            >
              Request via WhatsApp
            </a>
          </div>
        )}

        {errorMsg && (
          <p className="text-xs text-white" role="alert">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close audio player"
          className="flex h-10 w-10 shrink-0 items-center justify-center self-end text-white/60 transition-colors hover:text-white md:self-auto"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
