import type {
  Address,
  Conversation,
  Listing,
  Message,
  SessionUser,
  User
} from "@refinder/domain";

export interface ListingsListArgs {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  ownerId?: string;
  limit?: number;
  offset?: number;
}

export interface ListingsListResult {
  items: Listing[];
  total: number;
}

export interface ListingsCreateInput {
  title: string;
  description: string;
  category: string;
  priceCents: number;
  address: Address;
  images: { id: string; blobRef: string; isPrimary: boolean }[];
}

export interface ListingsUpdateInput extends Partial<ListingsCreateInput> {
  id: string;
}

export interface GetOrCreateConversationInput {
  listingId: string;
}

export type QueryName =
  | "auth.getSession"
  | "listings.list"
  | "listings.getById"
  | "conversations.listForUser"
  | "messages.listByConversation"
  | "favorites.listForUser";

export type MutationName =
  | "auth.signUp"
  | "auth.signIn"
  | "auth.signOut"
  | "listings.create"
  | "listings.update"
  | "listings.delete"
  | "conversations.getOrCreateForListing"
  | "messages.send"
  | "favorites.toggle";

export type SubscriptionName = "messages.listByConversation" | "listings.list";

export interface QueryArgs {
  "auth.getSession": Record<string, never>;
  "listings.list": ListingsListArgs;
  "listings.getById": { id: string };
  "conversations.listForUser": { type: "buyer" | "seller" };
  "messages.listByConversation": { conversationId: string };
  "favorites.listForUser": Record<string, never>;
}

export interface QueryResult {
  "auth.getSession": SessionUser | null;
  "listings.list": ListingsListResult;
  "listings.getById": Listing | null;
  "conversations.listForUser": Array<
    Conversation & {
      listing: Listing;
      counterparty: User;
      lastMessage?: Message;
    }
  >;
  "messages.listByConversation": { conversationId: string; messages: Message[] };
  "favorites.listForUser": string[];
}

export interface MutationArgs {
  "auth.signUp": { email: string; password: string; displayName: string };
  "auth.signIn": { email: string; password: string };
  "auth.signOut": Record<string, never>;
  "listings.create": ListingsCreateInput;
  "listings.update": ListingsUpdateInput;
  "listings.delete": { id: string };
  "conversations.getOrCreateForListing": GetOrCreateConversationInput;
  "messages.send": { conversationId: string; body: string };
  "favorites.toggle": { listingId: string };
}

export interface MutationResult {
  "auth.signUp": SessionUser;
  "auth.signIn": SessionUser;
  "auth.signOut": { ok: true };
  "listings.create": Listing;
  "listings.update": Listing;
  "listings.delete": { ok: true };
  "conversations.getOrCreateForListing": Conversation;
  "messages.send": Message;
  "favorites.toggle": { listingId: string; isFavorite: boolean };
}

export interface SubscriptionArgs {
  "messages.listByConversation": { conversationId: string };
  "listings.list": ListingsListArgs;
}

export interface SubscriptionResult {
  "messages.listByConversation": { conversationId: string; messages: Message[] };
  "listings.list": ListingsListResult;
}

export interface RefinderApi {
  query<TName extends QueryName>(
    name: TName,
    args: QueryArgs[TName]
  ): Promise<QueryResult[TName]>;
  mutation<TName extends MutationName>(
    name: TName,
    args: MutationArgs[TName]
  ): Promise<MutationResult[TName]>;
  subscribe<TName extends SubscriptionName>(
    name: TName,
    args: SubscriptionArgs[TName],
    onData: (result: SubscriptionResult[TName]) => void
  ): () => void;
}
