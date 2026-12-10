import { request } from "../../lib/api";
import { ArrowRight, Images } from "lucide-react";
import React from "react";

// Prévia da galeria na página inicial: mostra as fotos mais recentes.
export function GalleryPreviewSection({ onChange }) {
  const [photos, setPhotos] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    request("/public/gallery")
      .then((payload) => {
        if (active) setPhotos(Array.isArray(payload.images) ? payload.images.slice(0, 6) : []);
      })
      .catch(() => {
        if (active) setPhotos([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return null;

  return <section className="bg-wash py-16">
      <div className="container-if">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Galeria</p>
            <h2 className="section-title mt-2">Registros da edição</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#40543f] sm:text-[15px]">
              Um pouco do que ficou registrado nos dois dias de jogos em Itapetinga.
            </p>
          </div>
          <button type="button" onClick={() => onChange("galeria")} className="btn-ocean shrink-0">
            Ver galeria
            <ArrowRight size={14} />
          </button>
        </div>
        {photos.length === 0 ? <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[5px] border border-dashed border-[#cfe0cc] bg-white p-6 shadow-soft sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] bg-mint text-jungle">
                <Images size={18} />
              </span>
              <div>
                <p className="text-[15px] font-extrabold uppercase tracking-[0.12em] text-jungle">Em breve</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-stone">
                  As fotos da edição serão publicadas aqui.
                </p>
              </div>
            </div>
          </div> : <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => <button key={photo.id} type="button" onClick={() => onChange("galeria")} aria-label={"Abrir a galeria: " + photo.title} className="block overflow-hidden rounded-[5px] bg-white text-left shadow-card transition-colors hover:bg-[#fbfff9]">
              <img src={photo.dataUrl} alt={photo.title} loading="lazy" className="h-48 w-full object-cover" />
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-extrabold text-jungle">{photo.title}</p>
                  {photo.caption ? <p className="mt-0.5 truncate text-[10.5px] text-stone">{photo.caption}</p> : null}
                </div>
                <Images size={14} className="shrink-0 text-field" />
              </div>
            </button>)}
        </div>}
      </div>
    </section>;
}
