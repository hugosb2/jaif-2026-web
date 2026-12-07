import { BROADCAST } from "../../data/constants";
import { ExternalLink, Play } from "lucide-react";

// Faixa de transmissão: leva o visitante ao placar ao vivo dos jogos.
export function BroadcastBanner() {
  return (
    <section className="bg-wash pt-8 sm:pt-10">
      <div className="container-if">
        <a
          href={BROADCAST.url}
          target="_blank"
          rel="noreferrer"
          className="group flex flex-col gap-4 rounded-[6px] border border-sage bg-white px-5 py-4 shadow-soft transition-colors hover:border-jungle sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div className="flex items-center gap-7">
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-[5px] bg-jungle text-white sm:flex">
              <Play size={16} />
            </span>
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">
                Transmissão dos jogos
              </p>
              <p className="mt-1 text-[14px] font-extrabold leading-tight text-jungle sm:text-[15px]">
                Acompanhe o placar ao vivo em {BROADCAST.label}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-jungle px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors group-hover:bg-field">
            Assistir agora
            <ExternalLink size={12} />
          </span>
        </a>
      </div>
    </section>
  );
}
