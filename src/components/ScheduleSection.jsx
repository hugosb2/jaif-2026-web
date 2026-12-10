import { INITIAL_MATCHES, OFFICIAL_SITE, VENUES } from "../data/constants";
import { SCHEDULE_DAYS } from "../data/navigation";
import { request } from "../lib/api";
import { MatchCard } from "./MatchCard";
import { ScheduleHeading } from "./ScheduleHeading";
import { CalendarDays, Clock, LoaderCircle, SlidersHorizontal } from "lucide-react";
import React, { Fragment } from "react";

const ALL = "all";
const collator = new Intl.Collator("pt-BR");

const PERIODS = [
  { id: "manha", label: "Manhã" },
  { id: "tarde", label: "Tarde" },
  { id: "noite", label: "Noite" },
];

function periodOf(time) {
  const hour = Number.parseInt(String(time).slice(0, 2), 10);
  if (hour >= 18) {
    return "noite";
  }
  if (hour >= 12) {
    return "tarde";
  }
  return "manha";
}

function matchesLabel(count) {
  return count === 1 ? "1 partida" : count + " partidas";
}

function countBy(items, key) {
  const read = typeof key === "function" ? key : (item) => item[key];
  const counts = new Map();
  for (const item of items) {
    const value = read(item);
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return counts;
}

function FilterChip({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-[10.5px] font-extrabold transition-colors " +
        (active
          ? "border-field bg-ink text-white"
          : "border-sage bg-white text-jungle hover:border-field")
      }
    >
      <span className="min-w-0 leading-tight">{label}</span>
    </button>
  );
}

const OPENING_DAY = "09/12";

export function ScheduleSection() {
  const [day, setDay] = React.useState(SCHEDULE_DAYS[0].id);
  const [matchesByDay, setMatchesByDay] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [sport, setSport] = React.useState(ALL);
  const [period, setPeriod] = React.useState(ALL);
  const [time, setTime] = React.useState(ALL);

  React.useEffect(() => {
    let alive = true;
    request("/public/schedule")
      .then((payload) => {
        if (!alive) {
          return;
        }
        const byDay = {};
        for (const entry of SCHEDULE_DAYS) {
          byDay[entry.id] = [];
        }
        for (const match of payload.matches) {
          if (byDay[match.day]) {
            byDay[match.day].push(match);
          }
        }
        setMatchesByDay(byDay);
        const firstDay = SCHEDULE_DAYS.find((entry) => byDay[entry.id].length > 0);
        setDay((current) => (byDay[current]?.length ? current : firstDay ? firstDay.id : current));
      })
      .catch(() => {
        if (alive) {
          setMatchesByDay(null);
        }
      })
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const dayMatches = React.useMemo(
    () => (matchesByDay ? matchesByDay[day] || [] : INITIAL_MATCHES[day] || []),
    [matchesByDay, day]
  );

  const hasAnyMatch = Boolean(
    matchesByDay && Object.values(matchesByDay).some((list) => list.length > 0)
  );

  const sportCounts = React.useMemo(() => countBy(dayMatches, "sport"), [dayMatches]);
  const sports = React.useMemo(
    () => [...sportCounts.keys()].sort((a, b) => collator.compare(String(a), String(b))),
    [sportCounts]
  );
  const activeSport = sport === ALL || sportCounts.has(sport) ? sport : ALL;

  const sportMatches = React.useMemo(
    () => (activeSport === ALL ? dayMatches : dayMatches.filter((match) => match.sport === activeSport)),
    [dayMatches, activeSport]
  );

  const periodCounts = React.useMemo(
    () => countBy(sportMatches, (match) => periodOf(match.time)),
    [sportMatches]
  );
  const periods = React.useMemo(
    () =>
      PERIODS.filter((entry) => periodCounts.get(entry.id) > 0),
    [periodCounts]
  );
  const activePeriod = period === ALL || periodCounts.get(period) > 0 ? period : ALL;

  const periodMatches = React.useMemo(
    () =>
      activePeriod === ALL
        ? sportMatches
        : sportMatches.filter((match) => periodOf(match.time) === activePeriod),
    [sportMatches, activePeriod]
  );

  const timeCounts = React.useMemo(() => countBy(periodMatches, "time"), [periodMatches]);
  const times = React.useMemo(
    () => [...timeCounts.keys()].sort((a, b) => String(a).localeCompare(String(b), "pt-BR")),
    [timeCounts]
  );
  const activeTime = time === ALL || timeCounts.has(time) ? time : ALL;

  const filtersActive = activeSport !== ALL || activePeriod !== ALL || activeTime !== ALL;

  // Ao trocar de dia ou de modalidade, descarta filtros que deixaram de existir.
  React.useEffect(() => {
    if (sport !== ALL && !sportCounts.has(sport)) {
      setSport(ALL);
    }
  }, [sport, sportCounts]);

  React.useEffect(() => {
    if (period !== ALL && !(periodCounts.get(period) > 0)) {
      setPeriod(ALL);
    }
  }, [period, periodCounts]);

  React.useEffect(() => {
    if (time !== ALL && !timeCounts.has(time)) {
      setTime(ALL);
    }
  }, [time, timeCounts]);

  const visibleMatches = React.useMemo(
    () =>
      activeTime === ALL
        ? periodMatches
        : periodMatches.filter((match) => match.time === activeTime),
    [periodMatches, activeTime]
  );

  const clearFilters = () => {
    setSport(ALL);
    setPeriod(ALL);
    setTime(ALL);
  };

  const dayInfo = SCHEDULE_DAYS.find((entry) => entry.id === day);

  return (
    <Fragment>
      <ScheduleHeading
        eyebrow="Programação"
        title="Partidas e agenda"
        description="Confira dias, horários, confrontos e locais das partidas da edição de 2026, no Campus Itapetinga."
      />
      <div className="bg-wash py-12 sm:py-14">
        <div className="container-if">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {SCHEDULE_DAYS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setDay(entry.id)}
                  aria-pressed={day === entry.id}
                  className={
                    "rounded-[5px] border px-4 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.06em] transition-colors " +
                    (day === entry.id
                      ? "border-gold-bright bg-gold text-gold-ink"
                      : "border-sage bg-white text-jungle hover:border-field")
                  }
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <p className="text-[12px] text-stone">{dayInfo?.long}</p>
          </div>
          {loading ? (
            <div className="mt-6 flex items-center justify-center rounded-[5px] bg-white py-16 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div>
          ) : dayMatches.length === 0 ? (
            hasAnyMatch ? (
              <div className="mt-6 overflow-hidden rounded-[5px] bg-white shadow-card">
                <div className="h-1.5 bg-gold" />
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                      <Clock size={22} />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-field">
                        Edição 2026
                      </p>
                      <p className="mt-1 text-[18px] font-extrabold text-jungle">
                        {day === OPENING_DAY ? "Credenciamento e abertura" : "Sem partidas neste dia"}
                      </p>
                      <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#40543f]">
                        {day === OPENING_DAY
                          ? "Dia de chegada das delegações, credenciamento e cerimônia de abertura. As partidas começam em 10 de dezembro, às 07h30."
                          : "Não há partidas programadas para este dia. Consulte os outros dias para acompanhar os jogos já confirmados."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 overflow-hidden rounded-[5px] bg-white shadow-card">
                <div className="h-1.5 bg-red" />
                <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                      <CalendarDays size={22} />
                    </span>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-red">
                        Edição 2026
                      </p>
                      <p className="mt-1 text-[18px] font-extrabold text-jungle">
                        Programação em breve
                      </p>
                      <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-[#40543f]">
                        A organização ainda não divulgou horários e confrontos. Esta página será
                        atualizada assim que a tabela oficial for publicada.
                      </p>
                    </div>
                  </div>
                  <a href={OFFICIAL_SITE.source} target="_blank" rel="noreferrer" className="btn-ocean shrink-0">
                    Acompanhar o portal
                  </a>
                </div>
                <div className="grid gap-px border-t border-mint bg-mint sm:grid-cols-3">
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Credenciamento e abertura
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">9 de dezembro</p>
                  </div>
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Classificatórias
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">10 de dezembro</p>
                  </div>
                  <div className="bg-[#f7fff6] p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-field">
                      Semifinais e finais
                    </p>
                    <p className="mt-1 text-[13px] font-bold text-jungle">11 de dezembro</p>
                  </div>
                </div>
              </div>
            )
          ) : (
            <Fragment>
              <div className="mt-4 rounded-[5px] bg-white p-4 shadow-soft sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-jungle">
                    <SlidersHorizontal size={13} className="text-field" />
                    Filtrar programação
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-[11px] font-semibold text-stone">
                      {visibleMatches.length} de {matchesLabel(dayMatches.length)}
                    </p>
                    {filtersActive ? (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-field underline underline-offset-4 hover:text-jungle"
                      >
                        Limpar filtros
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="mb-1 block text-[9px] font-extrabold uppercase tracking-[0.1em] text-stone">
                      Modalidade
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <FilterChip
                        active={activeSport === ALL}
                        label="Todas"
                        onClick={() => setSport(ALL)}
                      />
                      {sports.map((name) => (
                        <FilterChip
                          key={name}
                          active={activeSport === name}
                          label={name}
                          onClick={() => setSport(activeSport === name ? ALL : name)}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 block text-[9px] font-extrabold uppercase tracking-[0.1em] text-stone">
                        Período
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <FilterChip
                          active={activePeriod === ALL}
                          label="Todos"
                          onClick={() => setPeriod(ALL)}
                        />
                        {periods.map((entry) => (
                          <FilterChip
                            key={entry.id}
                            active={activePeriod === entry.id}
                            label={entry.label}
                            onClick={() =>
                              setPeriod(activePeriod === entry.id ? ALL : entry.id)
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-1 block text-[9px] font-extrabold uppercase tracking-[0.1em] text-stone">
                        Horário
                      </p>
                      <select
                        value={activeTime}
                        onChange={(event) => setTime(event.target.value)}
                        aria-label="Filtrar por horário"
                        className="h-9 w-full rounded-[4px] border border-sage bg-white px-2.5 text-[10.5px] font-extrabold text-jungle outline-none transition-colors focus:border-field sm:w-auto"
                      >
                        <option value={ALL}>Todos os horários</option>
                        {times.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              {visibleMatches.length === 0 ? (
                <div className="mt-4 rounded-[4px] border border-dashed border-sage bg-[#fbfff9] px-5 py-10 text-center">
                  <p className="text-[12px] text-stone">
                    Nenhuma partida encontrada para os filtros selecionados.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.06em] text-field underline underline-offset-4 hover:text-jungle"
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  {visibleMatches.map((match, index) => (
                    <div
                      key={match.id}
                      className="animate-rise"
                      style={{ animationDelay: Math.min(index, 8) * 45 + "ms" }}
                    >
                      <MatchCard match={match} showScore={false} />
                    </div>
                  ))}
                </div>
              )}
            </Fragment>
          )}
          <div className="mt-6">
            <div className="rounded-[5px] bg-white p-5 shadow-soft">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-jungle">
                Locais e datas
              </h2>
              <ul className="mt-2 divide-y divide-mint">
                {VENUES.map((venue, index) => (
                  <li key={index} className="flex items-start justify-between gap-4 py-2.5">
                    <span className="text-[12px] font-bold text-jungle">{venue.name}</span>
                    <span className="max-w-[55%] text-right text-[11px] text-stone">
                      {venue.note}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}
