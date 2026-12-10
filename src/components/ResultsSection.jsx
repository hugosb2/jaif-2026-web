import { OFFICIAL_SITE } from "../data/constants";
import { request } from "../lib/api";
import { ResultsMatches } from "./ResultsMatches";
import { ScheduleHeading } from "./ScheduleHeading";
import { ArrowRight, ArrowUpRight, CalendarDays, LoaderCircle, Medal, Trophy } from "lucide-react";
import React from "react";

const MEDAL_ROWS = [
  { key: "gold", label: "Ouro", color: "#cf9a3a" },
  { key: "silver", label: "Prata", color: "#94a19b" },
  { key: "bronze", label: "Bronze", color: "#ad7444" },
];

function StatCard({ icon: Icon, label, value }) {
  return <div className="flex min-w-0 items-center gap-3 rounded-[5px] bg-white px-4 py-3.5 shadow-soft">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-mint text-jungle">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-[22px] font-extrabold leading-none text-jungle">{value}</p>
        <p className="mt-1 text-[9px] font-extrabold uppercase leading-tight tracking-[0.05em] text-[#40543f]">
          {label}
        </p>
      </div>
    </div>;
}

function ResultTab({ active, count, icon: Icon, label, onClick }) {
  return <button type="button" role="tab" aria-selected={active} onClick={onClick} className={"flex min-w-0 items-center justify-center gap-2 rounded-[4px] px-3 py-3 text-[11px] font-extrabold transition-colors sm:justify-start sm:px-4 " + (active ? "bg-ink text-white shadow-soft" : "text-jungle hover:bg-mint")}>
      <Icon size={15} className="shrink-0" />
      <span className="truncate">{label}</span>
      <span className={"ml-auto hidden min-w-6 rounded-[3px] px-1.5 py-0.5 text-center text-[9px] sm:inline " + (active ? "bg-white/10 text-white" : "bg-mint text-jungle")}>
        {count}
      </span>
    </button>;
}

function PanelHeading({ eyebrow, title, meta }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="section-title mt-2">{title}</h2>
      </div>
      <p className="text-[11px] text-stone">{meta}</p>
    </div>;
}

function MedalTable({ standings }) {
  return <div className="overflow-hidden rounded-[5px] bg-white shadow-card">
      <div className="h-1.5 bg-gold" />
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mint px-5 py-4 sm:px-6">
        <h3 className="text-[15px] font-extrabold text-jungle">Classificação por campus</h3>
        <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-stone">
          Ouro, prata e bronze
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left" style={{ minWidth: 460 }}>
          <thead className="bg-[#f7fff6]">
            <tr className="border-b border-mint text-[10px] font-extrabold uppercase tracking-[0.08em] text-stone">
              <th className="px-5 py-3 font-extrabold">Pos.</th>
              <th className="px-3 py-3 font-extrabold">Campus</th>
              {MEDAL_ROWS.map((row) => <th key={row.key} className="px-3 py-3 text-center font-extrabold">
                  <span className="inline-flex items-center justify-center gap-1.5">
                    <Medal size={13} style={{ color: row.color }} aria-hidden="true" />
                    {row.label}
                  </span>
                </th>)}
              <th className="px-5 py-3 text-center font-extrabold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mint">
            {standings.map((row, index) => {
              const badge = index === 0 ? "bg-gold/25 text-gold-ink" : index === 1 ? "bg-[#eef1ec] text-stone" : index === 2 ? "bg-[#f4e4d4] text-[#693624]" : "bg-mint text-jungle";
              return <tr key={row.campus} className="hover:bg-[#fbfff9]">
                  <td className="px-5 py-3">
                    <span className={"flex h-7 w-7 items-center justify-center rounded-full text-[10.5px] font-extrabold " + badge}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[13px] font-extrabold text-jungle">{row.campus}</td>
                  {MEDAL_ROWS.map((medal) => <td key={medal.key} className="px-3 py-3 text-center text-[13px] font-bold text-[#40543f]">
                      {row[medal.key]}
                    </td>)}
                  <td className="px-5 py-3 text-center">
                    <span className="inline-flex min-w-7 justify-center rounded-[3px] bg-ink px-2 py-0.5 text-[12px] font-extrabold text-white">
                      {row.total}
                    </span>
                  </td>
                </tr>;
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-mint bg-[#f7fff6] px-5 py-3 text-[10.5px] leading-relaxed text-stone">
        O quadro de medalhas é calculado automaticamente pelo placar: o campeão de cada
        modalidade leva ouro, o vice leva prata e o terceiro lugar leva bronze.
      </div>
    </div>;
}

function EmptyResults() {
  return <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <article className="relative overflow-hidden rounded-[5px] bg-[linear-gradient(120deg,#031f05_0%,#0a3b13_60%,#194918_100%)] p-6 text-white shadow-panel sm:p-8">
        <div aria-hidden="true" className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[20px] border-white/5" />
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">Edição 2026</p>
        <h2 className="mt-2 text-[24px] font-extrabold leading-tight sm:text-[28px]">
          Resultados em breve
        </h2>
        <p className="mt-2 max-w-md text-[13px] leading-relaxed text-foam/80">
          O quadro de medalhas e os resultados de cada partida serão publicados após as
          disputas de 10 e 11 de dezembro, no Campus Itapetinga.
        </p>
        <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-gold mt-6">
          Portal do IF Baiano
          <ArrowUpRight size={14} />
        </a>
        <div className="relative mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
          {[["10 dez", "Classificatórias"], ["11 dez", "Semifinais e finais"]].map(([day, label]) => <div key={day}>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-gold">{day}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-foam/85">{label}</p>
            </div>)}
        </div>
      </article>
      <article className="flex flex-col rounded-[5px] bg-white p-6 shadow-panel sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">Publicação</p>
            <h2 className="mt-1 text-[19px] font-extrabold leading-tight text-jungle">O que será publicado</h2>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
            <Trophy size={20} />
          </span>
        </div>
        <ul className="mt-4 divide-y divide-mint">
          {[{ icon: Trophy, title: "Quadro de medalhas", text: "Ouro, prata e bronze por campus, com total de medalhas." }, { icon: CalendarDays, title: "Resultados por jogo", text: "Placar de cada confronto entre os campi, rodada a rodada." }].map((item) => {
            const Icon = item.icon;
            return <li key={item.title} className="flex gap-3 py-3">
                <Icon size={16} className="mt-0.5 shrink-0 text-gold-bright" />
                <div>
                  <p className="text-[12.5px] font-extrabold text-jungle">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-stone">{item.text}</p>
                </div>
              </li>;
          })}
        </ul>
        <p className="mt-auto pt-4 text-[10px] uppercase tracking-[0.08em] text-stone">
          Publicação após o encerramento dos jogos
        </p>
      </article>
    </div>;
}

export function ResultsSection({ onChange }) {
  const [data, setData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState("jogos");

  React.useEffect(() => {
    let active = true;
    request("/public/results")
      .then((payload) => { if (active) setData(payload); })
      .catch(() => { if (active) setData(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const standings = data ? data.standings : [];
  const matches = (data ? data.matches || [] : []).filter(
    (match) =>
      match.woA === true ||
      match.woB === true ||
      (match.scoreA !== null &&
        match.scoreA !== undefined &&
        match.scoreB !== null &&
        match.scoreB !== undefined)
  );
  const medalTotal = standings.reduce((total, row) => total + row.total, 0);
  const goldTotal = standings.reduce((total, row) => total + row.gold, 0);
  const hasResults = standings.length > 0 || matches.length > 0;
  const tabs = [
    { key: "jogos", label: "Jogos", count: matches.length, icon: CalendarDays },
    { key: "medalhas", label: "Medalhas", count: standings.length, icon: Medal },
  ].filter((item) => item.count > 0);
  const activeTab = tabs.some((item) => item.key === tab) ? tab : tabs[0]?.key;

  return <>
      <ScheduleHeading eyebrow="Resultados" title="Resultados dos jogos" description={hasResults ? "Acompanhe os placares de cada confronto e o quadro de medalhas da edição de 2026." : "Os resultados da edição de 2026 serão publicados após o encerramento das disputas, com quadro de medalhas e placares dos jogos."} />
      <div className="bg-wash py-10 sm:py-12">
        <div className="container-if">
          {loading ? <div className="flex items-center justify-center rounded-[5px] bg-white py-20 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div> : !hasResults ? <EmptyResults /> : <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard icon={Trophy} label="Campi com medalha" value={standings.length} />
                <StatCard icon={Medal} label="Medalhas distribuídas" value={medalTotal} />
                <StatCard icon={Medal} label="Ouros conquistados" value={goldTotal} />
                <StatCard icon={CalendarDays} label="Jogos com resultado" value={matches.length} />
              </div>

              <div className="mt-5 rounded-[5px] bg-white p-1.5 shadow-soft" role="tablist" aria-label="Tipos de resultado">
                <div className="grid grid-cols-2 gap-1">
                  {tabs.map((item) => <ResultTab key={item.key} active={activeTab === item.key} count={item.count} icon={item.icon} label={item.label} onClick={() => setTab(item.key)} />)}
                </div>
              </div>

              <div className="mt-6" role="tabpanel">
                {activeTab === "jogos" ? <>
                    <PanelHeading eyebrow="Partidas" title="Resultados por jogo" meta={matches.length + " jogos"} />
                    <ResultsMatches matches={matches} />
                  </> : null}
                {activeTab === "medalhas" ? <>
                    <PanelHeading eyebrow="Classificação geral" title="Quadro de medalhas" meta="Calculado pelo placar" />
                    <MedalTable standings={standings} />
                  </> : null}
              </div>

              <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[5px] border-l-4 border-gold bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-field">Calendário completo</p>
                  <p className="mt-1 max-w-xl text-[12.5px] leading-relaxed text-[#40543f]">
                    Confira os dias, horários e locais das partidas que definiram o quadro de medalhas de 2026.
                  </p>
                </div>
                <button type="button" onClick={() => onChange("programacao")} className="btn-ocean w-full shrink-0 justify-center sm:w-auto">
                  Ver programação
                  <ArrowRight size={14} />
                </button>
              </div>
            </>}
        </div>
      </div>
    </>;
}
