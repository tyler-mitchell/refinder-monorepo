import React from "react";
import Map, { Marker, Popup } from "react-map-gl/maplibre";
import type { Listing } from "@refinder/domain";
import "maplibre-gl/dist/maplibre-gl.css";
import { toCurrency } from "@/lib/format";

interface ListingMapProps {
  listings: Listing[];
  activeListingId?: string;
  onSelect: (listing: Listing) => void;
}

export const ListingMap = ({ listings, activeListingId, onSelect }: ListingMapProps) => {
  const active = listings.find((listing) => listing.id === activeListingId);
  const center = React.useMemo<[number, number]>(
    () =>
      active
        ? [active.address.longitude, active.address.latitude]
        : [-98.49, 29.42],
    [active]
  );

  const [viewState, setViewState] = React.useState({
    longitude: center[0],
    latitude: center[1],
    zoom: 9,
  });

  React.useEffect(() => {
    setViewState((current) => ({
      ...current,
      longitude: center[0],
      latitude: center[1],
      zoom: active ? 12 : Math.max(9, current.zoom),
    }));
  }, [center, active]);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-panel">
      <div className="h-[420px] w-full">
        <Map
          {...viewState}
          onMove={(event: { viewState: typeof viewState }) => {
            setViewState(event.viewState);
          }}
          style={{ width: "100%", height: "100%" }}
          mapStyle="https://demotiles.maplibre.org/style.json"
        >
          {listings.map((listing) => (
            <React.Fragment key={listing.id}>
              <Marker
                longitude={listing.address.longitude}
                latitude={listing.address.latitude}
                anchor="bottom"
              >
                <button
                  onClick={() => onSelect(listing)}
                  className="rounded-lg border border-white bg-cyan-600 px-2 py-1 text-xs font-medium text-white shadow"
                  type="button"
                >
                  {toCurrency(listing.priceCents)}
                </button>
              </Marker>
            </React.Fragment>
          ))}

          {active ? (
            <Popup
              latitude={active.address.latitude}
              longitude={active.address.longitude}
              anchor="top"
              closeOnClick={false}
            >
              <div className="max-w-xs">
                <p className="font-medium">{active.title}</p>
                <p className="text-sm text-slate-600">{active.address.formatted}</p>
              </div>
            </Popup>
          ) : null}
        </Map>
      </div>
    </div>
  );
};
