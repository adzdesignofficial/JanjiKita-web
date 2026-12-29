import { Heart } from "lucide-react";

/**
 * Photo area used by every template.
 * When a real uploaded photo exists (`photoUrl` / gallery `src`) it is
 * shown cropped to fill the area; otherwise a soft gradient with the
 * couple's monogram stands in until Phase 5 uploads arrive.
 */
export function MonogramPhoto({ initials, gradient, photoUrl, className = "", textClass = "text-white/90" }) {
  if (photoUrl) {
    return (
      <div className={`overflow-hidden ${className}`} aria-hidden="true">
        <img src={photoUrl} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div
      className={`flex items-center justify-center ${className}`}
      style={{ background: gradient }}
      aria-hidden="true"
    >
      <span className={`font-serif text-5xl ${textClass}`}>{initials}</span>
    </div>
  );
}

export function GalleryTile({ item, className = "", iconClassName = "text-white/80" }) {
  if (item.src) {
    return (
      <div className={`group relative overflow-hidden ${className}`}>
        <img src={item.src} alt={item.caption || ""} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        {item.caption && (
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-6 pb-3 text-sm font-medium text-white">
            {item.caption}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      className={`group relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: item.gradient }}
    >
      <Heart className={`h-8 w-8 transition-transform duration-500 group-hover:scale-125 ${iconClassName}`} fill="currentColor" aria-hidden />
      <span className="absolute right-3 bottom-3 left-3 text-sm font-medium text-white drop-shadow">
        {item.caption}
      </span>
    </div>
  );
}
