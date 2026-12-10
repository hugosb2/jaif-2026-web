import { cardSoft, inputClass } from "../../data/constants";
import { request } from "../../lib/api";
import { Field } from "../Field";
import { ImagePlus, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import React from "react";

const MAX_SIDE = 1600;

function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("O arquivo escolhido não é uma imagem válida."));
    image.src = dataUrl;
  });
}

// Reduz a foto no navegador antes de enviar: a galeria guarda a imagem no banco.
async function prepareImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem (PNG, JPG, WEBP ou GIF).");
  }
  const original = await readFile(file);
  const image = await loadImage(original);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, width, height);
  return { dataUrl: canvas.toDataURL("image/jpeg", 0.82), width, height };
}

export function GalleryPanel({ notify }) {
  const [photos, setPhotos] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [title, setTitle] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [preview, setPreview] = React.useState(null);
  const [formError, setFormError] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const inputRef = React.useRef(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    request("/admin/gallery")
      .then((data) => {
        if (active) setPhotos(Array.isArray(data.images) ? data.images : []);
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

  async function choose(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    setFormError("");
    try {
      const prepared = await prepareImage(file);
      setPreview(prepared);
      if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, "").slice(0, 120));
    } catch (failure) {
      setPreview(null);
      setFormError(failure.message);
    }
  }

  async function save(event) {
    event.preventDefault();
    setFormError("");
    if (!preview) {
      setFormError("Escolha uma imagem para publicar.");
      return;
    }
    if (title.trim().length < 2) {
      setFormError("Informe um título com pelo menos 2 caracteres.");
      return;
    }
    setSaving(true);
    try {
      await request("/admin/gallery", {
        method: "POST",
        body: {
          title: title.trim(),
          caption: caption.trim(),
          image: preview.dataUrl,
          width: preview.width,
          height: preview.height,
        },
      });
      notify("Imagem publicada na galeria.");
      setTitle("");
      setCaption("");
      setPreview(null);
      if (inputRef.current) inputRef.current.value = "";
      setReload((value) => value + 1);
    } catch (failure) {
      setFormError(failure.details && failure.details.length ? failure.details.join(" ") : failure.message);
    } finally {
      setSaving(false);
    }
  }

  async function destroy(photo) {
    if (!window.confirm("Remover \"" + photo.title + "\" da galeria?")) return;
    try {
      await request("/admin/gallery/" + photo.id, { method: "DELETE" });
      notify("Imagem removida.");
      setReload((value) => value + 1);
    } catch (failure) {
      notify(failure.message, "error");
    }
  }

  return (
    <section>
      {error ? (
        <div className="mt-4 rounded-[5px] border-l-4 border-red bg-white p-4 shadow-soft">
          <p className="text-[11px] font-bold text-red">Não foi possível carregar a galeria.</p>
          <p className="mt-1 text-[10.5px] text-stone">{error}</p>
          <button type="button" onClick={() => setReload((value) => value + 1)} className="mt-3 inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Tentar novamente
          </button>
        </div>
      ) : null}

      <form onSubmit={save} className={cardSoft + " mt-4 p-5"}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-field">Galeria</p>
            <h2 className="mt-1 text-[16px] font-extrabold text-jungle">Publicar uma imagem</h2>
          </div>
          <ImagePlus size={20} className="text-gold-bright" />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Título">
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Abertura da edição" maxLength={120} className={inputClass} aria-label="Título da imagem" />
          </Field>
          <Field label="Legenda (opcional)">
            <input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Ex.: Campus Itapetinga" maxLength={240} className={inputClass} aria-label="Legenda da imagem" />
          </Field>
        </div>

        <div className="mt-3">
          <Field label="Imagem">
            <div className="flex flex-wrap items-center gap-3">
              <input ref={inputRef} type="file" accept="image/*" onChange={choose} className="text-[11px] text-stone" aria-label="Arquivo da imagem" />
              <span className="text-[10px] text-stone">JPG, PNG, WEBP ou GIF — redimensionada automaticamente.</span>
            </div>
          </Field>
        </div>

        {preview ? (
          <div className="mt-3 overflow-hidden rounded-[5px] border border-[#d8e5d3] bg-[#fbfff9]">
            <img src={preview.dataUrl} alt="Pré-visualização" className="h-40 w-full object-cover" />
            <p className="px-3 py-2 text-[10px] text-stone">{preview.width} × {preview.height} px</p>
          </div>
        ) : null}

        {formError ? <p className="mt-3 text-[10.5px] font-bold text-red">{formError}</p> : null}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" disabled={saving} className="btn-ocean">
            {saving ? <LoaderCircle size={13} className="animate-spin" /> : <ImagePlus size={13} />}
            Publicar imagem
          </button>
        </div>
      </form>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[11px] font-extrabold text-jungle">{photos.length} {photos.length === 1 ? "imagem publicada" : "imagens publicadas"}</p>
          <button type="button" onClick={() => setReload((value) => value + 1)} className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-field hover:text-jungle">
            <RefreshCw size={12} /> Atualizar
          </button>
        </div>
        {loading && photos.length === 0 ? (
          <div className="flex items-center justify-center rounded-[5px] bg-white py-16 shadow-soft"><LoaderCircle size={20} className="animate-spin text-field" /></div>
        ) : photos.length === 0 ? (
          <div className="rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-8 text-center shadow-soft">
            <ImagePlus size={22} className="mx-auto text-field" />
            <p className="mt-2 text-[12px] font-extrabold text-jungle">Nenhuma imagem publicada</p>
            <p className="mt-1 text-[10.5px] text-stone">As fotos enviadas acima aparecem no site.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <article key={photo.id} className="overflow-hidden rounded-[5px] bg-white shadow-soft">
                <img src={photo.dataUrl} alt={photo.title} className="h-40 w-full object-cover" />
                <div className="flex items-start justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-extrabold text-jungle">{photo.title}</p>
                    {photo.caption ? <p className="mt-0.5 text-[10.5px] leading-relaxed text-stone">{photo.caption}</p> : null}
                  </div>
                  <button type="button" onClick={() => destroy(photo)} aria-label={"Remover " + photo.title} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] text-stone transition-colors hover:bg-[#fdecec] hover:text-red">
                    <Trash2 size={13} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
