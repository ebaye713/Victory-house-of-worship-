import { BellRing, Clock, Radio, VolumeX } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function RingingAlertOverlay() {
  const {
    ringingAlert,
    joinLiveFromAlert,
    snoozeRingingAlert,
    stopRingingAlert,
  } = useAppState();

  if (!ringingAlert) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="ringing-alert-heading"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#070B14]/96 p-5 text-[#F7F5F0] backdrop-blur-xl"
    >
      <div className="w-full max-w-md rounded-[2rem] border border-[#C9A45C]/55 bg-[#0D1424] p-8 text-center">
        <span className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#E2C685]/70 bg-[#C9A45C]/15 text-[#E2C685]">
          <span
            aria-hidden="true"
            className="live-dot-pulse absolute inset-0 rounded-full border border-[#E2C685]/50"
          />
          <BellRing className="h-9 w-9" aria-hidden="true" />
        </span>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
          Victory House Alert
        </p>
        <h2
          id="ringing-alert-heading"
          className="mt-2 font-serif text-3xl font-medium leading-tight text-[#F7F5F0] sm:text-4xl"
        >
          Service is starting. Join Live
        </h2>
        <p className="mt-2 text-sm text-[#A8B0C2]">{ringingAlert.title}</p>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={joinLiveFromAlert}
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-6 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685]"
          >
            <Radio className="h-4 w-4" aria-hidden="true" />
            <span>Join Live</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={snoozeRingingAlert}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#C9A45C]/45 px-4 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Snooze 5 min</span>
            </button>
            <button
              type="button"
              onClick={stopRingingAlert}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stop</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
