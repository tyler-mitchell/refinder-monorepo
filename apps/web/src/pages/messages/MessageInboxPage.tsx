import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { ConversationTile } from "@/components/ConversationTile";
import { getApi } from "@/lib/apiClient";
import type { Listing, Message, User } from "@refinder/domain";

type ConversationRow = {
  id: string;
  listing: Listing;
  counterparty: User;
  updatedAt: number;
  lastMessage?: Message;
};

export const MessageInboxPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const mode = location.pathname.includes("/selling") ? "seller" : "buyer";
  const routeType = mode === "seller" ? "selling" : "buying";
  const [conversations, setConversations] = React.useState<ConversationRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let canceled = false;
    const load = async () => {
      const result = await getApi().query("conversations.listForUser", {
        type: mode === "seller" ? "seller" : "buyer",
      });
      if (!canceled) {
        setConversations(result as ConversationRow[]);
        setLoading(false);
      }
    };

    void load();
    return () => {
      canceled = true;
    };
  }, [mode]);

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <h1 className="mb-4 text-3xl font-bold">
          {mode === "seller" ? "Seller" : "Buying"} messages
        </h1>
        {loading ? <p className="rounded-xl border bg-white p-4">Loading inbox…</p> : null}

        <section className="grid gap-3 sm:grid-cols-2">
          {conversations.length === 0 && !loading ? (
            <p className="rounded-xl border bg-white p-4">No active conversations yet.</p>
          ) : null}

          {conversations.map((conversation) => (
            <ConversationTile
              key={conversation.id}
              listing={conversation.listing}
              counterparty={conversation.counterparty}
              type={mode === "seller" ? "seller" : "buyer"}
              active={false}
              lastMessage={conversation.lastMessage}
              onOpen={() => {
                navigate(`/marketplace/messages/${routeType}/${conversation.id}`);
              }}
            />
          ))}
        </section>
      </main>
    </div>
  );
};
