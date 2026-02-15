import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ListingCard } from "@/components/ListingCard";
import { ListingMap } from "@/components/ListingMap";
import { getApi } from "@/lib/apiClient";
import type { Listing } from "@refinder/domain";
import { useAuth } from "@/state/AuthContext";
import { Link } from "react-router-dom";

const categories = [
  "all",
  "wood",
  "brick",
  "tile",
  "glass",
  "concrete",
  "metal",
  "fabrics",
  "doors",
  "windows",
  "electronics",
];

export const MarketplacePage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [minPrice, setMinPrice] = React.useState("");
  const [maxPrice, setMaxPrice] = React.useState("");
  const [listingsState, setListingsState] = React.useState<
    { items: Listing[]; total: number }
  >({ items: [], total: 0 });
  const [selectedListing, setSelectedListing] = React.useState<string | undefined>(undefined);
  const [favoriteIds, setFavoriteIds] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(true);
  const [favError, setFavError] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const listArgs = React.useMemo(
    () => ({
      search: search.trim() || undefined,
      category: category === "all" ? undefined : category,
      minPrice: minPrice ? Number(minPrice) * 100 : undefined,
      maxPrice: maxPrice ? Number(maxPrice) * 100 : undefined,
    }),
    [search, category, minPrice, maxPrice]
  );

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const result = await getApi().query("listings.list", listArgs);
      if (!canceledRef.current) {
        setListingsState(result);
      }
    } catch (error) {
      if (!canceledRef.current) {
        setError((error as Error).message || "Unable to load marketplace");
      }
    } finally {
      if (!canceledRef.current) {
        setLoading(false);
      }
    }
  }, [listArgs]);
  const canceledRef = React.useRef(false);

  const readFavorites = React.useCallback(async () => {
    if (!user) {
      setFavoriteIds(new Set());
      return;
    }
    const result = await getApi().query("favorites.listForUser", {});
    if (!canceledRef.current) {
      setFavoriteIds(new Set(result));
    }
  }, [user]);

  React.useEffect(() => {
    canceledRef.current = false;
    void load();
    const unsubscribe = getApi().subscribe("listings.list", listArgs, (result) => {
      setListingsState(result);
    });
    void readFavorites();

    return () => {
      canceledRef.current = true;
      unsubscribe();
    };
  }, [load, listArgs, readFavorites]);

  React.useEffect(() => {
    void readFavorites();
  }, [user, readFavorites]);

  const selected = listingsState.items.find((listing) => listing.id === selectedListing);

  const onToggleFavorite = async (listingId: string) => {
    if (!user) {
      window.location.assign(`/login`);
      return;
    }
    setFavError(null);
    const currently = favoriteIds.has(listingId);
    const nextState = new Set(favoriteIds);
    if (currently) {
      nextState.delete(listingId);
    } else {
      nextState.add(listingId);
    }
    setFavoriteIds(nextState);
    try {
      const result = await getApi().mutation("favorites.toggle", {
        listingId,
      });
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (result.isFavorite) {
          next.add(listingId);
        } else {
          next.delete(listingId);
        }
        return next;
      });
    } catch (error) {
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (currently) {
          next.add(listingId);
        } else {
          next.delete(listingId);
        }
        return next;
      });
      setFavError((error as Error).message || "Favorite update failed");
    }
  };

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-6 md:grid-cols-[1.2fr,0.8fr] md:px-8">
        <section className="space-y-4">
          <div className="rounded-3xl border bg-white p-4 shadow-panel">
            <h1 className="text-2xl font-bold">Marketplace</h1>
            <p className="text-sm text-slate-600">Search reclaimed materials and start messaging instantly.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search materials"
                className="rounded-xl border border-slate-300 px-3 py-2"
                maxLength={120}
              />
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <input
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Min price"
                className="rounded-xl border border-slate-300 px-3 py-2"
                type="number"
              />
              <input
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Max price"
                className="rounded-xl border border-slate-300 px-3 py-2"
                type="number"
              />
            </div>
          </div>
          {loading ? <p className="rounded-xl border bg-white p-4 text-sm text-slate-600">Loading marketplace…</p> : null}
          {error ? <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : null}
          {favError ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">{favError}</p> : null}
          <div className="grid gap-3 sm:grid-cols-2">
            {listingsState.items.length === 0 ? (
              <p className="rounded-xl border bg-white p-4 text-sm text-slate-600">
                No listings yet. Create one from seller dashboard.
              </p>
            ) : null}
            {listingsState.items.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onSelect={(item) => setSelectedListing(item.id)}
                isFavorite={favoriteIds.has(listing.id)}
                onToggleFavorite={() => void onToggleFavorite(listing.id)}
                favoriteDisabled={loading}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Showing {listingsState.items.length} of {listingsState.total}
          </p>
        </section>
        <aside className="sticky top-20 h-fit">
          <ListingMap
            listings={listingsState.items}
            activeListingId={selected?.id}
            onSelect={(item) => setSelectedListing(item.id)}
          />
          <div className="mt-3 rounded-xl border bg-white p-3">
            {selected ? (
              <p className="text-sm">
                Focused on <strong>{selected.title}</strong> in {selected.address.city}.
              </p>
            ) : null}
            <Link
              className="mt-3 inline-flex rounded-full bg-slate-900 px-3 py-2 text-sm text-white"
              to={selected ? `/marketplace/materials/${selected.id}` : "/marketplace"}
            >
              View focused listing
            </Link>
          </div>
        </aside>
      </main>
    </div>
  );
};
