import { cardStrong, inputClass, labelClass } from "../../data/constants";
import { request } from "../../lib/api";
import {
  CircleAlert,
  LoaderCircle,
  Medal,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trophy,
} from "lucide-react";
import React from "react";

const MEDALS = [
  { position: 1, label: "Ouro", color: "#cf9a3a" },
  { position: 2, label: "Prata", color: "#94a19b" },
  { position: 3, label: "Bronze", color: "#ad7444" },
];
const collator = new Intl.Collator("pt-BR");
const EVERYONE = "";

function samePlaces(a, b) {
  if (a.length !== b.length) return false;
  return a.every((place, index) => place.position === b[index].position && place.campus === b[index].campus);
}

// Um cartão por prova: as três colocações e de onde vem o pódio que está no site.
function SportCard({ row, campuses, common, onChange, onReset, onApplyCommon }) {
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  async function choose(position, campus) {
    if (saving) return;
    setError("");
    if (!campus) {
      if (!(row.places || []).some((place) => place.position === position)) return;
      setSaving(true);
      try {
        await onReset(position);
      } catch (failure) {
        setError(failure.message);
      } finally {
        setSaving(false);
      }
      return;
    }
    setSaving(true);
    try {
      await onChange(position, campus);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-[5px] border border-[#d8e5d3] bg-white p-3 shadow-soft">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[13px] font-extrabold leading-tight text-jungle">{row.sport}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.06em]">
            {row.source === "manual" ? (
              <span className="rounded-[3px] bg-gold/20 px-1.5 py-0.5 text-gold-ink">Definido pela organização</span>
            ) : row.source === "auto" ? (
              <span className="rounded-[3px] bg-mint px-1.5 py-0.5 text-jungle">Vindo do placar</span>
            ) : (
              <span className="rounded-[3px] bg-[#eef1ec] px-1.5 py-0.5 text-stone">Sem pódio</span>
            )}
          </p>
        </div>
        {saving ? <LoaderCircle size={14} className="shrink-0 animate-spin text-field" /> : null}
      </div>

      <div className="mt-2.5 space-y-2">
        {MEDALS.map((medal) => {
          const current = (row.places || []).find((place) => place.position === medal.position);
          return (
            <div key={medal.position} className="flex items-center gap-2">
              <span className="inline-flex w-16 shrink-0 items-center gap-1 text-[9px] font-extrabold uppercase tracking-[0.06em] text-[#40543f]">
                <Medal size={11} style={{ color: medal.color }} aria-hidden="true" />
                {medal.position}º
              </span>
              <select
                aria-label={medal.label + " de " + row.sport}
                value={current ? current.campus : EVERYONE}
                disabled={saving}
                onChange={(event) => choose(medal.position, event.target.value)}
                className={inputClass + " h-9 px-2 text-[11.5px] font-bold text-jungle"}
              >
                <option value={EVERYONE}>{current ? "— limpar (volta ao placar)" : "— não definido"}</option>
                {campuses.map((campus) => (
                  <option key={campus.id} value={campus.name}>
                    {campus.name}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      {error ? (
        <p role="alert" className="mt-2 flex items-start gap-1.5 text-[10px] font-semibold text-red">
          <CircleAlert size={12} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={saving || !common}
          onClick={() => onApplyCommon(row.sport)}
          className="inline-flex h-8 items-center gap-1 rounded-[3px] border border-[#d8e5d3] px-2 text-[9px] font-extrabold uppercase tracking-[0.06em] text-jungle transition-colors hover:border-field disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Trophy size={10} />
          Usar padrão
        </button>
        {(row.places || []).length > 0 ? (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              if (window.confirm("Remover o pódio manual de " + row.sport + " e voltar a usar o placar?")) {
                onReset(null).catch((failure) => setError(failure.message));
              }
            }}
            className="inline-flex h-8 items-center gap-1 rounded-[3px] border border-[#d8e5d3] px-2 text-[9px] font-extrabold uppercase tracking-[0.06em] text-stone transition-colors hover:border-red hover:text-red disabled:opacity-50"
          >
            <RotateCcw size={10} />
            Limpar prova
          </button>
        ) : null}
      </div>
    </article>
  );
}

// Pódio manual: a organização define 1º, 2º e 3º de cada prova sem mexer nos
// placares. No modo automático, o que for informado aqui continua valendo.
export function PodiumPanel({ notify = () => {} }) {
  const [mode, setMode] = React.useState("auto");
  const [rows, setRows] = React.useState([]);
  const [campuses, setCampuses] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [savingMode, setSavingMode] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [common, setCommon] = React.useState({ 1: "", 2: "", 3: "" });

  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    Promise.all([request("/admin/podiums"), request("/admin/campuses")])
      .then(([podium, list]) => {
        if (!alive) return;
        setMode(podium.mode === "manual" ? "manual" : "auto");
        setRows(podium.rows || []);
        setCampuses((list.campuses || []).filter((campus) => campus.status !== "inactive"));
      })
      .catch((failure) => {
        if (alive) setError(failure.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  function bump() {
    setReloadKey((value) => value + 1);
  }

  async function changeMode(next) {
    if (next === mode || savingMode) return;
    setSavingMode(true);
    try {
      const data = await request("/admin/podiums/mode", { method: "PUT", body: { mode: next } });
      setMode(data.mode === "manual" ? "manual" : "auto");
      notify?.(
        data.mode === "manual"
          ? "Pódio manual ativado: o site mostra só o que a organização informar."
          : "Pódio automático: o placar define as medalhas."
      );
      bump();
    } catch (failure) {
      notify?.(failure.message, "error");
    } finally {
      setSavingMode(false);
    }
  }

  async function setPlace(sport, position, campus) {
    await request("/admin/podiums", { method: "PUT", body: { sport, position, campus } });
    notify?.(position + "º lugar de " + sport + ": " + campus + ".");
    bump();
  }

  async function clearSport(sport) {
    await request("/admin/podiums", { method: "DELETE", body: { scope: "sport", sport } });
    notify?.("Pódio manual de " + sport + " removido.");
    bump();
  }

  // Tira uma colocação da prova: as demais são reenviadas junto da equipe
  // escolhida (o endpoint salva o pódio da delegação de uma vez).
  async function clearPlace(sport, position) {
    if (position === null) return clearSport(sport);
    const row = rows.find((item) => item.sport === sport);
    const target = (row?.places || []).find((place) => place.position === position);
    if (!target) return;
    const entries = (row.places || [])
      .filter((place) => place.position !== position)
      .map((place) => ({ sport, position: place.position, campus: place.campus }));
    await request("/admin/podiums/campus", {
      method: "PUT",
      body: { campus: target.campus, entries },
    });
    notify?.(position + "º lugar de " + sport + " removido.");
    bump();
  }

  async function applyCommon(sport) {
    const entries = MEDALS.filter((medal) => common[medal.position]).map((medal) => ({
      sport,
      position: medal.position,
      campus: common[medal.position],
    }));
    if (entries.length === 0) return;
    // Uma delegação por colocação: se a mesma equipe aparece nas três, o
    // endpoint de delegação faria a terceira apagar a primeira. Salva uma a uma.
    for (const entry of entries) {
      await request("/admin/podiums", {
        method: "PUT",
        body: { sport: entry.sport, position: entry.position, campus: entry.campus },
      });
    }
    notify?.("Pódio de " + sport + " preenchido com o padrão.");
    bump();
  }

  const visible = React.useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => row.sport.toLowerCase().includes(term));
  }, [rows, query]);

  const filled = rows.filter((row) => row.filled).length;
  const pending = rows.length - filled;

  return (
    <div className="mt-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-extrabold text-jungle">Pódio por prova</p>
          <p className="mt-0.5 text-[10.5px] text-stone">
            {filled} de {rows.length} provas com pódio · {pending} sem definição
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-stone">Pódio</span>
          <div className="flex rounded-[5px] border border-[#d8e5d3] bg-white p-1">
            {[
              { id: "auto", label: "Automático" },
              { id: "manual", label: "Manual" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={savingMode}
                onClick={() => changeMode(item.id)}
                aria-pressed={mode === item.id}
                className={
                  "h-8 rounded-[3px] px-3 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors disabled:opacity-60 " +
                  (mode === item.id ? "bg-jungle text-white" : "text-stone hover:text-jungle")
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={bump}
            aria-label="Atualizar pódio"
            title="Atualizar pódio"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#d8e5d3] bg-white text-field transition-colors hover:border-field"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <div className="mb-3 rounded-[4px] border-l-4 border-field bg-white p-3 shadow-soft">
        <p className="text-[10.5px] leading-relaxed text-stone">
          {mode === "manual"
            ? "Modo manual: o site mostra apenas o pódio informado aqui. Provas sem pódio definido não aparecem."
            : "Modo automático: o pódio sai do placar de cada partida. O que for informado aqui tem prioridade e substitui o cálculo daquela prova."}
        </p>
      </div>

      <div className={cardStrong + " mb-4 p-3"}>
        <div className="grid gap-2 sm:grid-cols-3">
          {MEDALS.map((medal) => (
            <label key={medal.position} className="min-w-0">
              <span className={labelClass}>
                <span className="inline-flex items-center gap-1">
                  <Medal size={11} style={{ color: medal.color }} aria-hidden="true" />
                  Padrão {medal.label.toLowerCase()}
                </span>
              </span>
              <select
                value={common[medal.position]}
                onChange={(event) => setCommon((current) => ({ ...current, [medal.position]: event.target.value }))}
                className={inputClass + " h-10 px-2 text-[11.5px] font-bold text-jungle"}
                aria-label={"Delegação padrão do " + medal.position + "º lugar"}
              >
                <option value="">—</option>
                {campuses.map((campus) => (
                  <option key={campus.id} value={campus.name}>
                    {campus.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="mt-2 flex min-w-0 items-center gap-2 rounded-[4px] border border-[#cfe0cc] bg-[#fbfff9] px-3">
          <Search size={15} className="shrink-0 text-stone" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar modalidade"
            aria-label="Buscar modalidade para definir o pódio"
            className="h-12 min-w-0 flex-1 bg-transparent text-[16px] font-medium text-ink outline-none placeholder:text-stone/60 sm:text-[12px]"
          />
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-stone">
          Os selects de “padrão” não salvam nada: servem para o botão <strong className="font-extrabold text-jungle">Usar padrão</strong> de cada prova.
        </p>
      </div>

      {error ? (
        <div className={cardStrong + " p-4"}>
          <p className="text-[11px] font-bold text-red">Não foi possível carregar o pódio.</p>
          <p className="mt-1 text-[10.5px] text-stone">{error}</p>
          <button
            type="button"
            onClick={bump}
            className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle"
          >
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : loading ? (
        <div className={cardStrong + " flex items-center justify-center py-16"}>
          <LoaderCircle size={20} className="animate-spin text-field" />
        </div>
      ) : visible.length === 0 ? (
        <div className={cardStrong + " px-4 py-10 text-center"}>
          <p className="text-[12px] font-bold text-jungle">Nenhuma prova encontrada.</p>
          <p className="mt-1 text-[10.5px] text-stone">As provas vêm da programação cadastrada.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {visible.map((row) => (
            <SportCard
              key={row.sport}
              row={row}
              campuses={campuses}
              common={common[1] || common[2] || common[3]}
              onChange={(position, campus) => setPlace(row.sport, position, campus)}
              onReset={(position) => clearPlace(row.sport, position)}
              onApplyCommon={applyCommon}
            />
          ))}
        </div>
      )}
    </div>
  );
}
