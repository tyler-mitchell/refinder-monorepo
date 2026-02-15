import React from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { ListingMap } from "@/components/ListingMap";
import { useAuth } from "@/state/AuthContext";
import { getApi } from "@/lib/apiClient";
import { relativeTime, toCurrency } from "@/lib/format";
import type { Listing } from "@refinder/domain";

export const ListingDetailPage = () => {
  const { listingId } = useParams<{ listingId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [listing, setListing] = React.useState<Listing | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [sending, setSending] = React.useState(false);
  const [favoriteLoading, setFavoriteLoading] = React.useState(false);
  const [isFavorite, setIsFavorite] = React.useState(false);
  const [viewerIndex, setViewerIndex] = React.useState(0);
  const { user } = useAuth();
  const backTo = (location.state as { from?: string } | undefined)?.from || "/marketplace";

  React.useEffect(() => {
    if (!listingId) return;
    let canceled = false;

    const fetchListing = async () => {
      try {
        const response = await getApi().query("listings.getById", { id: listingId });
        if (!canceled) {
          setListing(response);
        }
      } catch {
        if (!canceled) {
          setError("Listing not found");
        }
      } finally {
        if (!canceled) {
          setLoading(false);
        }
      }
    };

    void fetchListing();

    return () => {
      canceled = true;
    };
  }, [listingId]);

  React.useEffect(() => {
    let canceled = false;
    const fetchFavoriteState = async () => {
      if (!listingId || !user) {
        setIsFavorite(false);
        return;
      }
      try {
        const favorites = await getApi().query("favorites.listForUser", {});
        if (!canceled) {
          setIsFavorite(favorites.includes(listingId));
        }
      } catch {
        if (!canceled) {
          setIsFavorite(false);
        }
      }
    };

    void fetchFavoriteState();

    return () => {
      canceled = true;
    };
  }, [listingId, user]);

  const startDiscussion = async () => {
    if (!listing) return;
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      setSending(true);
      const conversation = await getApi().mutation("conversations.getOrCreateForListing", {
        listingId: listing.id,
      });
      navigate(`/marketplace/messages/buying/${conversation.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const onToggleFavorite = async () => {
    if (!listing || !user) {
      navigate("/login");
      return;
    }

    try {
      setFavoriteLoading(true);
      const result = await getApi().mutation("favorites.toggle", {
        listingId: listing.id,
      });
      setIsFavorite(result.isFavorite);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!listing) {
    return <div className="p-6">{error ?? "Listing not found"}</div>;
  }

  const mainImage = listing.images[viewerIndex]?.blobRef || listing.images[0]?.blobRef;

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <div className="rounded-3xl border bg-white p-4 shadow-panel md:p-6">
          <div className="mb-3">
            <button
              type="button"
              className="rounded-full border border-slate-200 px-3 py-1 text-sm"
              onClick={() => navigate(backTo === "" ? "/marketplace" : backTo)}
            >
              ← Back
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
            <section className="space-y-3">
              <img
                src={mainImage}
                alt={listing.title}
                className="h-64 w-full rounded-xl object-cover"
              />
              {listing.images.length > 1 ? (
                <div className="grid grid-cols-5 gap-2">
                  {listing.images.map((image, index) => (
                    <button
                      type="button"
                      key={image.id}
                      className={`overflow-hidden rounded-lg border ${
                        index === viewerIndex ? "border-cyan-600" : "border-slate-200"
                      }`}
                      onClick={() => setViewerIndex(index)}
                    >
                      <img
                        src={image.blobRef}
                        alt={listing.title}
                        className="h-16 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm text-slate-700">Seller: {listing.ownerId}</p>
                <p className="text-xs text-slate-500">ID: {listing.id}</p>
              </div>
            </section>
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="rounded-full bg-cyan-100 px-3 py-1 text-sm font-semibold text-cyan-800 inline-flex">
                  {listing.category}
                </p>
                <button
                  type="button"
                  onClick={() => void onToggleFavorite()}
                  disabled={favoriteLoading || !user}
                  className="rounded-full border border-slate-300 px-3 py-1 text-sm disabled:opacity-60"
                >
                  {favoriteLoading ? "Saving..." : isFavorite ? "Saved" : "Save"}
                </button>
              </div>
              <h1 className="text-2xl font-bold">{listing.title}</h1>
              <p className="text-sm text-slate-600">{listing.description}</p>
              <p className="text-3xl font-bold text-cyan-700">{toCurrency(listing.priceCents)}</p>
              <p className="text-sm text-slate-500">{listing.address.formatted}</p>
              <p className="text-xs text-slate-500">Listed {relativeTime(listing.createdAt)}</p>

              <div className="flex gap-2">
                <button
                  onClick={startDiscussion}
                  disabled={sending || listing.ownerId === user?.id}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  type="button"
                >
                  {sending ? "Starting..." : "Start conversation"}
                </button>
                {listing.ownerId === user?.id ? (
                  <span className="self-center text-sm text-slate-500">Your listing</span>
                ) : null}
              </div>

              {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            </section>
          </div>

          <div className="mt-6">
            <ListingMap listings={[listing]} activeListingId={listing.id} onSelect={() => undefined} />
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <Link to="/marketplace" className="text-sm text-slate-700 underline">
              Explore more listings
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
