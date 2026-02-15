import React from "react";
import type { Message, User, Listing } from "@refinder/domain";

interface ConversationTileProps {
  listing: Listing;
  counterparty: User;
  type: "buyer" | "seller";
  active: boolean;
  lastMessage?: Message;
  onOpen: () => void;
}

export const ConversationTile = ({
  listing,
  counterparty,
  type,
  active,
  lastMessage,
  onOpen,
}: ConversationTileProps) => (
  <button
    onClick={onOpen}
    type="button"
    className={`w-full rounded-2xl border p-3 text-left ${
      active ? "border-cyan-300 bg-cyan-50" : "border-slate-200 bg-white"
    }`}
  >
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-sm font-semibold">{listing.title}</p>
        <p className="text-xs text-slate-500">{type === "buyer" ? "From Seller" : "From Buyer"}</p>
        <p className="text-sm text-slate-700">{counterparty.displayName}</p>
      </div>
      <span className="text-xs text-slate-500">{listing.address.city}</span>
    </div>
    {lastMessage ? <p className="mt-2 truncate text-xs text-slate-600">{lastMessage.body}</p> : null}
  </button>
);
