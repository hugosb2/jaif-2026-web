import { request } from "../lib/api";
import { ScheduleHeading } from "./ScheduleHeading";
import { Camera, Image as ImageIcon, LoaderCircle, X } from "lucide-react";
import React from "react";

// Galeria pública: as imagens são cadastradas pela organização no painel.
export function GallerySection() {
  const [photos, setPhotos] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [failed, setFailed] = React.useState(false);
  const [open, setOpen] = React.useState(null);

  React.useEffect(() => {
    let active = true;
    request("/public/gallery")
      .then((payload) => {
        if (active) setPhotos(Array.isArray(payload.images) ? payload.images : []);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    function onKey(event) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return <>
      <ScheduleHeading eyebrow="Galeria" title="Galeria de imagens" description="Fotos e registros da edição de 2026 publicados pela organização." />
      <div className="bg-wash py-10 sm:py-12">
        <div className="container-if">
          {loading ? <div className="flex items-center justify-center rounded-[5px] bg-white py-20 shadow-soft">
              <LoaderCircle size={22} className="animate-spin text-field" />
            </div> : failed ? <div className="rounded-[5px] border-l-4 border-red bg-white p-6 shadow-soft">
              <p className="text-[12.5px] font-extrabold text-jungle">Não foi possível carregar a galeria</p>
              <p className="mt-1 text-[11px] leading-relaxed text-stone">Tente novamente em instantes.</p>
            </div> : photos.length === 0 ? <div className="rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-10 text-center shadow-soft">
              <Camera size={26} className="mx-auto text-field" />
              <p className="mt-3 text-[15px] font-extrabold text-jungle">Galeria em construção</p>
              <p className="mx-auto mt-1 max-w-md text-[11.5px] leading-relaxed text-stone">
                Assim que a organização publicar as fotos da edição, elas aparecem aqui.
              </p>
            </div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => <button key={photo.id} type="button" onClick={() => setOpen(photo)} aria-label={"Ampliar " + photo.title} className="block overflow-hidden rounded-[5px] bg-white text-left shadow-card transition-colors hover:bg-[#fbfff9]">
                  <img src={photo.dataUrl} alt={photo.title} loading="lazy" className="h-48 w-full object-cover" />
                  <div className="px-4 py-3">
                    <p className="truncate text-[12.5px] font-extrabold text-jungle">{photo.title}</p>
                    {photo.caption ? <p className="mt-1 text-[11px] leading-relaxed text-stone">{photo.caption}</p> : null}
                  </div>
                </button>)}
            </div>}
        </div>
      </div>
      {open ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink p-4" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <button type="button" onClick={() => setOpen(null)} aria-label="Fechar imagem" className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
            <X size={18} />
          </button>
          <figure className="flex flex-col items-center" onClick={(event) => event.stopPropagation()}>
            <img src={open.dataUrl} alt={open.title} style={{ maxHeight: "72vh", maxWidth: "100%", width: "auto" }} className="rounded-[5px]" />
            <figcaption className="mt-4 text-center">
              <p className="text-[13px] font-extrabold text-white">{open.title}</p>
              {open.caption ? <p className="mt-1 text-[11px] text-white/70">{open.caption}</p> : null}
            </figcaption>
          </figure>
        </div> : null}
    </>;
}
