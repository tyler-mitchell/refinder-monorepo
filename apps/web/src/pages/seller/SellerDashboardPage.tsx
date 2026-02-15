import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { ListingCard } from "@/components/ListingCard";
import { useAuth } from "@/state/AuthContext";
import { getApi } from "@/lib/apiClient";
import type { Listing } from "@refinder/domain";

export const SellerDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = React.useState<Listing[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) return;

    let canceled = false;
    const load = async () => {
      setLoading(true);
      const response = await getApi().query("listings.list", { ownerId: user.id });
      if (!canceled) {
        setListings(response.items);
        setLoading(false);
      }
    };

    const unsubscribe = getApi().subscribe(
      "listings.list",
      { ownerId: user.id },
      (result) => {
        setListings(result.items);
        setLoading(false);
      }
    );

    void load();
    return () => {
      canceled = true;
      unsubscribe();
    };
  }, [user]);

  if (!user) {
    return null;
  }

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <button
            className="rounded-xl bg-cyan-700 px-4 py-2 text-sm font-semibold text-white"
            onClick={() => navigate("/marketplace/selling/new")}
            type="button"
          >
            Create listing
          </button>
        </div>

        {loading ? <p className="rounded-xl border bg-white p-4">Loading your listings...</p> : null}

        {listings.length === 0 && !loading ? (
          <div className="rounded-2xl border bg-white p-4">
            <p>No listings yet.</p>
            <Link
              to="/marketplace/selling/new"
              className="mt-3 inline-block text-cyan-700 underline"
            >
              Create first listing
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onSelect={() => navigate(`/marketplace/materials/${listing.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
