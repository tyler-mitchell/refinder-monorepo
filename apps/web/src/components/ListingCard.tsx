import React from "react";
import { useNavigate } from "react-router-dom";
import type { Listing } from "@refinder/domain";
import { toCurrency } from "@/lib/format";

interface ListingCardProps {
  listing: Listing;
  onSelect?: (listing: Listing) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => Promise<void> | void;
  favoriteDisabled?: boolean;
}

export const ListingCard = ({
  listing,
  onSelect,
  isFavorite,
  onToggleFavorite,
  favoriteDisabled,
}: ListingCardProps) => {
  const navigate = useNavigate();
  const img = listing.images[0]?.blobRef ?? "/placeholder.png";
  const showFavorite = Boolean(onToggleFavorite);
  const favoriteLabel = isFavorite ? "Remove from favorites" : "Save listing";

  return (
    <article className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white/95 p-2 shadow-panel transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden rounded-2xl">
        <img src={img} alt={listing.title} className="h-full w-full object-cover" />
        {showFavorite ? (
          <button
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleFavorite?.();
            }}
            disabled={favoriteDisabled}
            type="button"
            aria-label={favoriteLabel}
            className="absolute left-3 top-3 inline-flex rounded-full border border-white/80 bg-black/70 px-3 py-1 text-xs font-semibold text-white transition hover:bg-black/90 disabled:opacity-60"
          >
            {isFavorite ? "★ Saved" : "☆ Save"}
          </button>
        ) : null}
      </div>
      <button
        type="button"
        className="mt-3 w-full px-2 pb-2 text-left"
        onClick={() => {
          onSelect?.(listing);
          navigate(`/marketplace/materials/${listing.id}`);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect?.(listing);
            navigate(`/marketplace/materials/${listing.id}`);
          }
        }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{listing.title}</h3>
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">{listing.category}</span>
        </div>
        <p className="mt-2 text-sm text-slate-600">{listing.address.city}, {listing.address.state}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xl font-bold text-cyan-700">{toCurrency(listing.priceCents)}</span>
          <span className="text-xs uppercase tracking-wide text-slate-500">{new Date(listing.createdAt).toLocaleDateString()}</span>
        </div>
      </button>
    </article>
  );
};
