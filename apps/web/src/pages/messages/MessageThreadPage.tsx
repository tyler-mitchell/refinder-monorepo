import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { getApi } from "@/lib/apiClient";
import { useAuth } from "@/state/AuthContext";
import type { Conversation, Listing, Message, User } from "@refinder/domain";

type ConversationRow = {
  id: string;
  listing: Listing;
  counterparty: User;
  updatedAt: number;
  lastMessage?: Message;
};

export const MessageThreadPage = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const routeType = location.pathname.includes("/selling") ? "selling" : "buying";

  const [threads, setThreads] = React.useState<ConversationRow[]>([]);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [text, setText] = React.useState("");
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    void getApi()
      .query("conversations.listForUser", {
        type: routeType === "selling" ? "seller" : "buyer",
      })
      .then((result) => {
        setThreads(result as ConversationRow[]);
      });
  }, [routeType]);

  React.useEffect(() => {
    if (!conversationId) return;
    let canceled = false;
    const loadMessages = async () => {
      const result = await getApi().query("messages.listByConversation", {
        conversationId,
      });
      if (!canceled) {
        setMessages(result.messages);
      }
    };

    const unsubscribe = getApi().subscribe(
      "messages.listByConversation",
      { conversationId },
      (result) => {
        setMessages(result.messages);
      }
    );

    void loadMessages();

    return () => {
      canceled = true;
      unsubscribe();
    };
  }, [conversationId]);

  const activeConversation = threads.find((conversation) => conversation.id === conversationId);

  const send = async () => {
    if (!conversationId || !user || !text.trim()) return;

    const optimisticBody = text.trim();
    const optimisticMessage: Message = {
      id: `optimistic-${Date.now()}`,
      conversationId,
      senderId: user.id,
      body: optimisticBody,
      createdAt: Date.now(),
    };

    setText("");
    setMessages((current) => [...current, optimisticMessage]);
    setSending(true);

    try {
      await getApi().mutation("messages.send", {
        conversationId,
        body: optimisticBody,
      });
    } catch (err) {
      setMessages((current) => current.filter((message) => message.id !== optimisticMessage.id));
      setText(optimisticBody);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-[320px,1fr] md:px-8">
        <section className="space-y-2">
          <button
            onClick={() => navigate(`/marketplace/messages/${routeType}`)}
            className="rounded-md border px-3 py-2 text-sm"
            type="button"
          >
            Back
          </button>
          {threads.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => navigate(`/marketplace/messages/${routeType}/${conversation.id}`)}
              className={`w-full rounded-xl border p-3 text-left ${
                conversation.id === conversationId ? "bg-slate-900 text-white" : "bg-white"
              }`}
              type="button"
            >
              <div className="text-sm font-semibold">{conversation.listing.title}</div>
              <div className="text-xs">{conversation.counterparty.displayName}</div>
            </button>
          ))}
        </section>

        <section className="rounded-xl border bg-white p-4">
          {activeConversation ? (
            <>
              <div className="mb-3 rounded-lg bg-cyan-50 p-3">
                <p className="font-semibold">{activeConversation.listing.title}</p>
                <p className="text-sm text-slate-600">{activeConversation.counterparty.displayName}</p>
              </div>

              <div className="h-[360px] space-y-2 overflow-auto rounded-lg border p-3">
                {messages.length === 0 ? <p className="text-sm text-slate-500">No messages yet.</p> : null}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-xl px-3 py-2 text-sm ${
                      message.senderId === user?.id
                        ? "ml-12 bg-cyan-100"
                        : "mr-12 bg-slate-100"
                    }`}
                  >
                    {message.body}
                    <div className="text-xs text-slate-500">
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  className="flex-1 rounded-xl border px-3 py-2"
                  placeholder="Type a message"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void send();
                    }
                  }}
                />
                <button
                  onClick={() => void send()}
                  type="button"
                  disabled={sending}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
                >
                  {sending ? "Sending" : "Send"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-slate-500">Select a conversation to continue.</p>
          )}
        </section>
      </main>
    </div>
  );
};
