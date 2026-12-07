import { BROADCAST, OFFICIAL_SITE } from "../data/constants";
import { SITE_TABS } from "../data/navigation";
import { ArrowRight, ArrowUpRight, ExternalLink, Menu, Play, X } from "lucide-react";
import React from "react";
export function SiteHeader({
  active: d,
  onChange: v
}) {
  const [f, R] = React.useState(!1),
    [I, T] = React.useState(!1);
  React.useEffect(() => {
    const S = () => {
      return T(window.scrollY > 28);
    };
    S();
    window.addEventListener("scroll", S, {
      passive: !0
    });
    return () => {
      return window.removeEventListener("scroll", S);
    };
  }, []);
  React.useEffect(() => {
    if (!f) {
      return;
    }
    const S = F => {
      F.key === "Escape" && R(!1);
    };
    window.addEventListener("keydown", S);
    return () => {
      return window.removeEventListener("keydown", S);
    };
  }, [f]);
  const E = S => {
    v(S);
    R(!1);
  };
  return <header className={"fixed inset-x-0 top-0 z-50 transition-colors duration-300 " + (f || I ? "bg-ink shadow-[0_1px_0_rgba(255,255,255,0.08)]" : "bg-transparent")}>
      <div className="container-if flex h-24 items-center justify-between gap-4">
        <button type="button" onClick={() => {
        return E("visao");
      }} className="flex min-w-0 shrink-0 items-center gap-3 text-left" aria-label="IF Baiano — Central dos Jogos JAIF 2026">
          <img
            src="/ifbaiano-branco.png"
            alt="Instituto Federal de Educação, Ciência e Tecnologia Baiano"
            className="w-auto"
            style={{ height: "clamp(3.25rem, 5.5vw, 3.75rem)" }}
          />
          <span className="hidden h-8 w-px bg-white/20 sm:block lg:hidden" />
          <span className="hidden text-[9px] font-bold uppercase leading-[1.35] tracking-[0.18em] text-foam/75 sm:block lg:hidden">
            Central
            <br />
            dos Jogos
          </span>
        </button>
        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Navegação principal">
          {SITE_TABS.map((S, __i) => {
          return <button key={__i} type="button" onClick={() => {
            return E(S.id);
          }} aria-current={d === S.id ? "page" : void 0} className={"text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors " + (d === S.id ? "text-[#41ff3e]" : "text-white hover:text-foam hover:underline")}>
                {S.label}
              </button>;
        })}
          <a href={BROADCAST.url} target="_blank" rel="noreferrer" className="ml-1 inline-flex items-center gap-1.5 rounded-[4px] border border-gold/60 px-3.5 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-gold transition-colors hover:border-gold hover:bg-gold hover:text-gold-ink">
            <Play size={12} />
            Assistir
          </a>
          <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-[4px] bg-red px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors hover:bg-red-deep">
            Portal do IF Baiano
            <ArrowUpRight size={13} />
          </a>
        </nav>
        <button type="button" onClick={() => {
        return R(S => {
          return !S;
        });
      }} aria-expanded={f} aria-controls="menu-mobile" aria-label={f ? "Fechar menu" : "Abrir menu"} className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/20 text-white transition-colors hover:border-white/40 lg:hidden">
          {f ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {f ? <nav id="menu-mobile" className="animate-[fadein_0.25s_ease-out] border-t border-white/10 bg-ink px-5 pb-6 pt-2 lg:hidden" aria-label="Menu móvel">
          {SITE_TABS.map((S, __i) => {
        return <button key={__i} type="button" onClick={() => {
          return E(S.id);
        }} aria-current={d === S.id ? "page" : void 0} className={"flex w-full items-center justify-between border-b border-white/5 py-3.5 text-left text-[12px] font-bold uppercase tracking-[0.08em] " + (d === S.id ? "text-[#41ff3e]" : "text-white")}>
                {S.label}
                <ArrowRight size={15} className="text-white/30" />
              </button>;
      })}
          <a href={BROADCAST.url} target="_blank" rel="noreferrer" className="mt-4 flex w-full items-center justify-between gap-2 rounded-[4px] border border-gold/50 px-4 py-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-gold transition-colors hover:bg-white/5">
            <span className="inline-flex items-center gap-2">
              <Play size={13} />
              Assistir às partidas
            </span>
            <span className="text-[9px] font-bold text-foam/50">{BROADCAST.label}</span>
          </a>
          <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-red mt-3 w-full">
            Portal do IF Baiano
            <ExternalLink size={14} />
          </a>
        </nav> : null}
    </header>;
}