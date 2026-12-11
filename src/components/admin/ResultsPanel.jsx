import { cardStrong } from "../../data/constants";
import { request } from "../../lib/api";
import { MatchScoresPanel } from "./MatchScoresPanel";
import { PodiumPanel } from "./PodiumPanel";
import { LoaderCircle, Medal, RefreshCw } from "lucide-react";
import React from "react";

const MEDALS = [
  { key: "gold", label: "Ouro", color: "#cf9a3a" },
  { key: "silver", label: "Prata", color: "#94a19b" },
  { key: "bronze", label: "Bronze", color: "#ad7444" },
];

const MODES = [
  { id: "auto", label: "Automático" },
  { id: "manual", label: "Manual" },
];

function MedalRow({ row, onSave }) {
  const [form, setForm] = React.useState({
    gold: row.gold,
    silver: row.silver,
    bronze: row.bronze,
  });
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setForm({ gold: row.gold, silver: row.silver, bronze: row.bronze });
  }, [row.id, row.gold, row.silver, row.bronze]);

  async function persist(next) {
    const values = {
      gold: Number(next.gold) || 0,
      silver: Number(next.silver) || 0,
      bronze: Number(next.bronze) || 0,
    };
    if (saving) return;
    if (values.gold === row.gold && values.silver === row.silver && values.bronze === row.bronze) {
      return;
    }
    setSaving(true);
    try {
      await onSave(row.id, values);
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr className="hover:bg-[#fbfff9]">
      <td className="px-4 py-2.5">
        <span className="text-[12.5px] font-bold text-jungle">{row.name}</span>
      </td>
      {MEDALS.map((medal) => (
        <td key={medal.key} className="px-3 py-2">
          <input
            type="number"
            min="0"
            max="999"
            value={form[medal.key]}
            onChange={(event) => setForm((current) => ({ ...current, [medal.key]: event.target.value }))}
            onBlur={(event) => persist({ ...form, [medal.key]: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            aria-label={medal.label + " de " + row.name}
            className="h-9 w-16 rounded-[3px] border border-[#d8e5d3] bg-white px-2 text-center text-[12px] font-bold text-jungle outline-none focus:border-field"
          />
        </td>
      ))}
      <td className="px-4 py-2.5 text-right text-[13px] font-extrabold text-jungle">
        {(Number(form.gold) || 0) + (Number(form.silver) || 0) + (Number(form.bronze) || 0)}
      </td>
    </tr>
  );
}

export function ResultsPanel({ notify }) {
  const [tab, setTab] = React.useState("medals");
  const [campuses, setCampuses] = React.useState([]);
  const [mode, setMode] = React.useState("auto");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [savingMode, setSavingMode] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    request("/admin/results")
      .then((data) => {
        if (!active) return;
        setCampuses(data.campuses || []);
        setMode(data.mode === "manual" ? "manual" : "auto");
      })
      .catch((failure) => {
        if (active) setError(failure.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reload]);

  const medalTable = React.useMemo(() => {
    const rows = campuses.map((campus) => ({
      id: campus.id,
      name: campus.name,
      gold: campus.standing ? campus.standing.gold : 0,
      silver: campus.standing ? campus.standing.silver : 0,
      bronze: campus.standing ? campus.standing.bronze : 0,
    }));
    rows.sort(
      (a, b) =>
        b.gold - a.gold ||
        b.silver - a.silver ||
        b.bronze - a.bronze ||
        a.name.localeCompare(b.name, "pt-BR")
    );
    return mode === "manual" ? rows : rows.filter((row) => row.gold + row.silver + row.bronze > 0);
  }, [campuses, mode]);

  function bump() {
    setReload((value) => value + 1);
  }

  async function changeMode(next) {
    if (next === mode || savingMode) return;
    setSavingMode(true);
    try {
      const data = await request("/admin/results/mode", { method: "PUT", body: { mode: next } });
      setMode(data.mode === "manual" ? "manual" : "auto");
      notify?.(
        data.mode === "manual"
          ? "Quadro de medalhas em modo manual."
          : "Quadro de medalhas voltou ao automático."
      );
      bump();
    } catch (failure) {
      notify?.(failure.message);
    } finally {
      setSavingMode(false);
    }
  }

  async function saveMedals(id, values) {
    try {
      await request("/admin/standings/" + id, { method: "PUT", body: values });
      notify?.("Medalhas atualizadas.");
      bump();
    } catch (failure) {
      notify?.(failure.message);
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-wrap rounded-[5px] border border-[#d8e5d3] bg-white p-1 sm:inline-flex sm:w-auto">
          {[
            { id: "medals", label: "Medalhas" },
            { id: "scores", label: "Placares" },
            { id: "podium", label: "Pódio por prova" },
          ].map((item) => (
            <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={"flex h-10 flex-1 items-center justify-center rounded-[3px] px-3 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors " + (tab === item.id ? "bg-jungle text-white" : "text-stone hover:text-jungle")}>
              {item.label}
            </button>
          ))}
        </div>
        {tab === "medals" ? (
          <div className="flex items-center gap-2">
            <span className="text-[9.5px] font-extrabold uppercase tracking-[0.08em] text-stone">Quadro</span>
            <div className="flex rounded-[5px] border border-[#d8e5d3] bg-white p-1">
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={savingMode}
                  onClick={() => changeMode(item.id)}
                  aria-pressed={mode === item.id}
                  className={"h-8 rounded-[3px] px-3 text-[9.5px] font-extrabold uppercase tracking-[0.05em] transition-colors disabled:opacity-60 " + (mode === item.id ? "bg-jungle text-white" : "text-stone hover:text-jungle")}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {error && tab !== "scores" ? (
        <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar os resultados.</p>
          <p className="mt-1 text-[10.5px] text-stone">{error}</p>
          <button type="button" onClick={bump} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : null}
      {tab === "scores" ? (
        <MatchScoresPanel notify={notify} />
      ) : tab === "podium" ? (
        <PodiumPanel notify={notify} />
      ) : (
        <div className="mt-4">
          <div className="mb-4">
            <p className="text-[11px] font-extrabold text-jungle">
              {mode === "manual" ? medalTable.length + " delegações" : medalTable.length + " campi com medalha"}
            </p>
            <p className="mt-0.5 text-[10.5px] text-stone">
              {mode === "manual"
                ? "Modo manual: digite ouro, prata e bronze de cada delegação. Os números ficam salvos e o site passa a exibir esse quadro (não dependem do placar)."
                : "O quadro é calculado automaticamente: ouro, prata e bronze saem do resultado de cada prova. Para mudar as medalhas, corrija o placar da partida ou mude para o modo manual."}
            </p>
          </div>
          <div className={cardStrong + " overflow-hidden"}>
            <div className="h-1.5 bg-gold" />
            {loading && campuses.length === 0 ? (
              <div className="flex items-center justify-center py-16"><LoaderCircle size={20} className="animate-spin text-field" /></div>
            ) : medalTable.length === 0 ? (
              <p className="px-4 py-10 text-center text-[11px] text-stone">Nenhuma medalha distribuída até agora.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left" style={{ minWidth: "560px" }}>
                  <thead className="border-b border-mint bg-[#f7fff6]">
                    <tr className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-stone">
                      <th className="px-4 py-3 font-extrabold">Campus</th>
                      {MEDALS.map((medal) => (
                        <th key={medal.key} className="px-3 py-3 font-extrabold">
                          <span className="inline-flex items-center gap-1.5">
                            <Medal size={12} style={{ color: medal.color }} aria-hidden="true" />
                            {medal.label}
                          </span>
                        </th>
                      ))}
                      <th className="px-4 py-3 text-right font-extrabold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-mint">
                    {medalTable.map((row) =>
                      mode === "manual" ? (
                        <MedalRow key={row.id} row={row} onSave={saveMedals} />
                      ) : (
                        <tr key={row.id} className="hover:bg-[#fbfff9]">
                          <td className="px-4 py-2.5"><span className="text-[12.5px] font-bold text-jungle">{row.name}</span></td>
                          {MEDALS.map((medal) => (
                            <td key={medal.key} className="px-3 py-2.5"><span className="block text-center text-[12px] font-bold text-jungle">{row[medal.key]}</span></td>
                          ))}
                          <td className="px-4 py-2.5 text-right text-[13px] font-extrabold text-jungle">{row.gold + row.silver + row.bronze}</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <div className="border-t border-mint bg-[#f7fff6] px-4 py-3 text-[10px] text-stone">
              {mode === "manual"
                ? "Ordenado por ouro, prata e bronze (valores digitados)."
                : "Ordenado por ouro, prata e bronze (critério do placar)."}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

