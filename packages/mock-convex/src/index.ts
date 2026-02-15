import {
  Address,
  Conversation,
  Listing,
  ListingImage,
  Message,
  SessionUser,
  User,
  UserRole,
  listingImageSchema,
  listingSchema,
} from "@refinder/domain";
import type {
  Conversation as ConvConversation,
  Message as ConvMessage,
  RefinderApi,
  QueryArgs,
  QueryName,
  QueryResult,
  MutationArgs,
  MutationName,
  MutationResult,
  SubscriptionArgs,
  SubscriptionName,
  SubscriptionResult,
} from "@refinder/api-contract";

const APP_DB_NAME = "refinder-mock-v2";
const APP_STORE_NAME = "state-store";
const APP_STORAGE_KEY = "app-state";
const APP_STORAGE_FALLBACK_KEY = "refinder.mock.convex.v2";
const SESSION_TOKEN_KEY = "refinder.session";
const LISTING_IMAGE_LIMIT = 8;
const DEFAULT_LISTING_LIMIT = 30;

interface StoredUser extends User {
  password: string;
  role: UserRole;
}

interface PersistedState {
  schemaVersion: 1;
  state: StoreShape;
}

interface StoreShape {
  users: StoredUser[];
  sessions: {
    token: string;
    userId: string;
    createdAt: number;
  }[];
  listings: Listing[];
  conversations: ConvConversation[];
  messages: ConvMessage[];
  favorites: { userId: string; listingId: string }[];
}

interface PersistenceLayer {
  load(): Promise<StoreShape | null>;
  save(state: StoreShape): Promise<void>;
}

interface ListingsSubscription {
  id: string;
  args: QueryArgs["listings.list"];
  cb: (payload: QueryResult["listings.list"]) => void;
}

interface MessagesSubscription {
  id: string;
  args: QueryArgs["messages.listByConversation"];
  cb: (payload: QueryResult["messages.listByConversation"]) => void;
}

const seedAddress = (overrides: Partial<Address> = {}): Address => ({
  latitude: 29.428,
  longitude: -98.492,
  line1: "1212 Reuse Street",
  city: "San Antonio",
  state: "TX",
  postalCode: "78249",
  country: "United States",
  formatted: "1212 Reuse Street, San Antonio, TX 78249",
  ...overrides,
});

const seedImage = (id: string): ListingImage => ({
  id,
  blobRef:
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='640' height='420'><rect fill='%23f1f5f9' width='640' height='420'/><text x='25' y='220' font-size='36' fill='%230f172a'>Refinder Seed</text></svg>",
  isPrimary: true,
});

const seededSellerId = "seed-seller";
const seededBuyerId = "seed-buyer";

const seededListing: Listing = {
  id: "listing-1",
  ownerId: seededSellerId,
  title: "Premium Reclaimed Pine Boards",
  description: "Freshly recut structural wood boards ready for a renovation project.",
  category: "wood",
  priceCents: 3500,
  address: seedAddress({
    line1: "1423 Timber Avenue",
    city: "San Antonio",
    state: "TX",
    formatted: "1423 Timber Avenue, San Antonio, TX",
  }),
  images: [seedImage("image-1")],
  createdAt: Date.now() - 1000 * 60 * 60,
  updatedAt: Date.now() - 1000 * 60 * 60,
  status: "active",
};

const seededListingBuyer: Listing = {
  id: "listing-2",
  ownerId: seededBuyerId,
  title: "Recovered Brick Bundle (120 pcs)",
  description: "Cleaned reclaimed bricks from a recent deconstruction project.",
  category: "brick",
  priceCents: 2200,
  address: seedAddress({
    line1: "88 Mission Lane",
    city: "Austin",
    state: "TX",
    formatted: "88 Mission Lane, Austin, TX",
  }),
  images: [seedImage("image-2")],
  createdAt: Date.now() - 1000 * 60 * 50,
  updatedAt: Date.now() - 1000 * 60 * 50,
  status: "active",
};

const seededConversation: ConvConversation = {
  id: "conversation-1",
  listingId: seededListing.id,
  ownerId: seededSellerId,
  buyerId: seededBuyerId,
  createdAt: Date.now() - 1000 * 60 * 55,
  updatedAt: Date.now() - 1000 * 40,
};

const seededConversationCross: ConvConversation = {
  id: "conversation-2",
  listingId: seededListingBuyer.id,
  ownerId: seededBuyerId,
  buyerId: seededSellerId,
  createdAt: Date.now() - 1000 * 60 * 35,
  updatedAt: Date.now() - 1000 * 60 * 20,
};

const seededMessages: ConvMessage[] = [
  {
    id: "msg-1",
    conversationId: seededConversation.id,
    senderId: seededSellerId,
    body: "Available this week for pickup.",
    createdAt: Date.now() - 1000 * 60 * 45,
  },
  {
    id: "msg-2",
    conversationId: seededConversationCross.id,
    senderId: seededBuyerId,
    body: "Yes, these bricks are still available.",
    createdAt: Date.now() - 1000 * 60 * 18,
  },
];

const createId = (prefix: string): string => `${prefix}-${Math.random().toString(36).slice(2, 11)}-${Date.now()}`;

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const parsePrice = (value: unknown): number => {
  const parsed = toNumber(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error("Price must be a valid non-negative number.");
  }
  return Math.round(parsed);
};

const toSessionUser = (user: StoredUser): SessionUser => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
  role: user.role,
});

const normalizeAddressText = (address: Address): Address => ({
  ...address,
  line1: address.line1 || "",
  city: address.city || "",
  state: address.state || "",
  postalCode: address.postalCode || "",
  country: address.country || "United States",
  formatted: address.formatted || `${address.line1 ?? ""}, ${address.city ?? ""}`.trim(),
});

class MemoryPersistence implements PersistenceLayer {
  private state: StoreShape | null = null;

  async load(): Promise<StoreShape | null> {
    return this.state;
  }

  async save(state: StoreShape): Promise<void> {
    this.state = structuredClone(state);
  }
}

class LocalStoragePersistence implements PersistenceLayer {
  async load(): Promise<StoreShape | null> {
    if (typeof window === "undefined") {
      return null;
    }

    const raw = window.localStorage.getItem(APP_STORAGE_FALLBACK_KEY);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as PersistedState;
      if (!parsed || parsed.schemaVersion !== 1 || !parsed.state) {
        return null;
      }
      return parsed.state;
    } catch {
      return null;
    }
  }

  async save(state: StoreShape): Promise<void> {
    if (typeof window === "undefined") {
      return;
    }
    const payload: PersistedState = { schemaVersion: 1, state };
    window.localStorage.setItem(APP_STORAGE_FALLBACK_KEY, JSON.stringify(payload));
  }
}

class IndexedDbPersistence implements PersistenceLayer {
  private db: IDBDatabase | null = null;

  private async openDb(): Promise<IDBDatabase> {
    if (typeof window === "undefined") {
      throw new Error("IndexedDB is unavailable.");
    }
    if (!window.indexedDB) {
      throw new Error("IndexedDB is unavailable.");
    }

    if (this.db) {
      return this.db;
    }

    this.db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = window.indexedDB.open(APP_DB_NAME, 1);

      request.onerror = () => {
        reject(request.error ?? new Error("Failed opening mock DB."));
      };

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(APP_STORE_NAME)) {
          db.createObjectStore(APP_STORE_NAME);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };
    });

    return this.db;
  }

  async load(): Promise<StoreShape | null> {
    try {
      const db = await this.openDb();
      const state = await new Promise<StoreShape | null>((resolve) => {
        const tx = db.transaction(APP_STORE_NAME, "readonly");
        const request = tx.objectStore(APP_STORE_NAME).get(APP_STORAGE_KEY);
        request.onsuccess = () => {
          const payload = request.result as PersistedState | undefined;
          if (!payload || payload.schemaVersion !== 1 || !payload.state) {
            resolve(null);
            return;
          }
          resolve(payload.state);
        };
        request.onerror = () => {
          resolve(null);
        };
      });
      return state;
    } catch {
      return null;
    }
  }

  async save(state: StoreShape): Promise<void> {
    try {
      const db = await this.openDb();
      const payload: PersistedState = { schemaVersion: 1, state };
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(APP_STORE_NAME, "readwrite");
        const request = tx.objectStore(APP_STORE_NAME).put(payload, APP_STORAGE_KEY);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error ?? new Error("Failed writing mock DB."));
      });
    } catch {
      return;
    }
  }
}

class HybridPersistence implements PersistenceLayer {
  private primary: PersistenceLayer;
  private fallback: PersistenceLayer;

  constructor() {
    this.primary = typeof window !== "undefined" && window.indexedDB
      ? new IndexedDbPersistence()
      : new LocalStoragePersistence();
    this.fallback = new LocalStoragePersistence();
  }

  async load(): Promise<StoreShape | null> {
    const loaded = await this.primary.load();
    if (loaded) {
      return loaded;
    }
    return this.fallback.load();
  }

  async save(state: StoreShape): Promise<void> {
    try {
      await this.primary.save(state);
    } catch {
      await this.fallback.save(state);
    }
  }
}

const createPersistence = (): PersistenceLayer => {
  if (typeof window === "undefined") return new MemoryPersistence();
  return new HybridPersistence();
};

class MockConvexApi implements RefinderApi {
  private store: StoreShape;
  private ready: Promise<void>;
  private persistence: PersistenceLayer;
  private listeners: {
    "listings.list": ListingsSubscription[];
    "messages.listByConversation": MessagesSubscription[];
  } = {
    "listings.list": [],
    "messages.listByConversation": [],
  };

  constructor() {
    this.store = this.createSeedState();
    this.persistence = createPersistence();
    this.ready = this.bootstrapState();
  }

  private ensureSeedFixtures(state: StoreShape): StoreShape {
    const users = Array.isArray(state.users) ? [...state.users] : [];
    const sessions = Array.isArray(state.sessions) ? [...state.sessions] : [];
    const listings = Array.isArray(state.listings) ? [...state.listings] : [];
    const conversations = Array.isArray(state.conversations)
      ? [...state.conversations]
      : [];
    const messages = Array.isArray(state.messages) ? [...state.messages] : [];
    const favorites = Array.isArray(state.favorites) ? [...state.favorites] : [];

    const hasSeller = users.some((user) => user.id === seededSellerId);
    if (!hasSeller) {
      users.push({
        id: seededSellerId,
        email: "seller@refinder.example",
        displayName: "Refinder Seller",
        role: "seller",
        password: "password",
        createdAt: Date.now() - 1000 * 60 * 60 * 24,
        avatarUrl: "https://i.pravatar.cc/150?img=12",
      });
    }

    const hasBuyer = users.some((user) => user.id === seededBuyerId);
    if (!hasBuyer) {
      users.push({
        id: seededBuyerId,
        email: "buyer@refinder.example",
        displayName: "Refinder Buyer",
        role: "buyer",
        password: "password",
        createdAt: Date.now() - 1000 * 60 * 60 * 24,
        avatarUrl: "https://i.pravatar.cc/150?img=56",
      });
    }

    if (!listings.some((listing) => listing.id === seededListing.id)) {
      listings.push(seededListing);
    }
    if (!listings.some((listing) => listing.id === seededListingBuyer.id)) {
      listings.push(seededListingBuyer);
    }

    if (!conversations.some((conversation) => conversation.id === seededConversation.id)) {
      conversations.push(seededConversation);
    }
    if (
      !conversations.some((conversation) => conversation.id === seededConversationCross.id)
    ) {
      conversations.push(seededConversationCross);
    }

    seededMessages.forEach((message) => {
      if (!messages.some((existing) => existing.id === message.id)) {
        messages.push(message);
      }
    });

    const favoritesKey = new Set(
      favorites.map((favorite) => `${favorite.userId}:${favorite.listingId}`)
    );
    if (!favoritesKey.has(`${seededBuyerId}:${seededListing.id}`)) {
      favorites.push({ userId: seededBuyerId, listingId: seededListing.id });
    }
    if (!favoritesKey.has(`${seededSellerId}:${seededListingBuyer.id}`)) {
      favorites.push({ userId: seededSellerId, listingId: seededListingBuyer.id });
    }

    return {
      users,
      sessions,
      listings,
      conversations,
      messages,
      favorites,
    };
  }

  private async bootstrapState(): Promise<void> {
    const existing = await this.persistence.load();
    if (!existing) {
      this.store = this.createSeedState();
      await this.persistState();
      return;
    }

    if (
      !Array.isArray(existing.users) ||
      !Array.isArray(existing.listings) ||
      !Array.isArray(existing.conversations) ||
      !Array.isArray(existing.messages)
    ) {
      this.store = this.createSeedState();
      await this.persistState();
      return;
    }

    this.store = this.ensureSeedFixtures(existing);
    await this.persistState();
  }

  private async ensureReady() {
    await this.ready;
  }

  private async persistState() {
    try {
      await this.persistence.save(structuredClone(this.store));
    } catch {
      return;
    }
  }

  private setSessionToken(token: string) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SESSION_TOKEN_KEY, token);
  }

  private clearSessionToken() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(SESSION_TOKEN_KEY);
  }

  private getCurrentSession(): SessionUser | null {
    const token =
      typeof window === "undefined"
        ? null
        : window.localStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) {
      return null;
    }

    const session = this.store.sessions.find((item) => item.token === token);
    if (!session) {
      return null;
    }

    const user = this.store.users.find((item) => item.id === session.userId);
    if (!user) {
      return null;
    }

    return toSessionUser(user);
  }

  private emitListings() {
    void Promise.all(
      this.listeners["listings.list"].map(async (subscription) => {
        const payload = await this.query("listings.list", subscription.args);
        subscription.cb(payload);
      })
    );
  }

  private emitMessages(conversationId?: string) {
    void Promise.all(
      this.listeners["messages.listByConversation"].map(async (subscription) => {
        if (
          conversationId &&
          subscription.args.conversationId !== conversationId
        ) {
          return;
        }
        const payload = await this.query("messages.listByConversation", {
          conversationId: subscription.args.conversationId,
        });
        subscription.cb(payload);
      })
    );
  }

  private getListings(args: QueryArgs["listings.list"]): {
    items: Listing[];
    total: number;
  } {
    const searchLower = (args.search || "").trim().toLowerCase();
    const ownerId = args.ownerId?.trim();
    const category = args.category?.trim();
    const minPrice =
      args.minPrice !== undefined ? parsePrice(args.minPrice) : undefined;
    const maxPrice =
      args.maxPrice !== undefined ? parsePrice(args.maxPrice) : undefined;

    const offset = Math.max(0, Math.round(toNumber(args.offset ?? 0)));
    const limit = Math.max(
      1,
      Math.min(
        60,
        Math.round(toNumber(args.limit ?? DEFAULT_LISTING_LIMIT))
      )
    );

    const filtered = this.store.listings
      .filter((listing) => listing.status === "active")
      .filter((listing) => (ownerId ? listing.ownerId === ownerId : true))
      .filter((listing) => (category ? listing.category === category : true))
      .filter((listing) =>
        minPrice !== undefined ? listing.priceCents >= minPrice : true
      )
      .filter((listing) =>
        maxPrice !== undefined ? listing.priceCents <= maxPrice : true
      )
      .filter((listing) => {
        if (!searchLower) return true;
        const haystack = `${listing.title} ${listing.description} ${listing.category} ${listing.address.city} ${listing.address.state}`.toLowerCase();
        return haystack.includes(searchLower);
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  }

  private getConversations(type: "buyer" | "seller"):
    | (Conversation & { listing: Listing; counterparty: User; lastMessage?: Message })[]
    | [] {
    const user = this.getCurrentSession();
    if (!user) {
      return [];
    }

    return this.store.conversations
      .filter((conversation) =>
        type === "buyer"
          ? conversation.buyerId === user.id
          : conversation.ownerId === user.id
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((conversation) => {
        const listing = this.store.listings.find(
          (item) => item.id === conversation.listingId
        );
        if (!listing) return null;

        const counterpartyId =
          type === "buyer" ? conversation.ownerId : conversation.buyerId;
        const counterparty = this.store.users.find(
          (item) => item.id === counterpartyId
        );
        if (!counterparty) return null;

        const latestMessage = [...this.store.messages]
          .filter((message) => message.conversationId === conversation.id)
          .sort((a, b) => b.createdAt - a.createdAt)[0];

        return {
          ...conversation,
          listing,
          counterparty,
          lastMessage: latestMessage,
        };
      })
      .filter(Boolean) as Array<
      Conversation & { listing: Listing; counterparty: User; lastMessage?: Message }
    >;
  }

  private signUp(payload: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<SessionUser> {
    const email = payload.email.trim().toLowerCase();
    const existing = this.store.users.find((user) => user.email.toLowerCase() === email);
    if (existing) {
      throw new Error("An account already exists for this email.");
    }

    const created: StoredUser = {
      id: createId("user"),
      email,
      displayName: payload.displayName.trim(),
      createdAt: Date.now(),
      role: "seller",
      password: payload.password,
    };

    this.store.users.push(created);
    const token = createId("session");
    this.store.sessions = [{ token, userId: created.id, createdAt: Date.now() }];
    this.setSessionToken(token);
    this.persistState();

    return Promise.resolve(toSessionUser(created));
  }

  private signIn(payload: { email: string; password: string }): Promise<SessionUser> {
    const email = payload.email.trim().toLowerCase();
    const existing = this.store.users.find(
      (user) => user.email.toLowerCase() === email
    );
    if (!existing || existing.password !== payload.password) {
      throw new Error("Invalid credentials");
    }

    const token = createId("session");
    this.store.sessions = [{ token, userId: existing.id, createdAt: Date.now() }];
    this.setSessionToken(token);
    this.persistState();

    return Promise.resolve(toSessionUser(existing));
  }

  private listOrCreateConversation(payload: {
    listingId: string;
  }): Conversation {
    const user = this.getCurrentSession();
    if (!user) {
      throw new Error("Please sign in to start a conversation");
    }

    const listing = this.store.listings.find(
      (candidate) => candidate.id === payload.listingId
    );
    if (!listing) {
      throw new Error("Listing not found");
    }

    if (listing.ownerId === user.id) {
      throw new Error("Owners cannot message their own listing");
    }

    const existing = this.store.conversations.find(
      (conversation) =>
        conversation.listingId === payload.listingId &&
        conversation.ownerId === listing.ownerId &&
        conversation.buyerId === user.id
    );

    if (existing) {
      return existing;
    }

    const now = Date.now();
    const created: ConvConversation = {
      id: createId("conversation"),
      listingId: listing.id,
      ownerId: listing.ownerId,
      buyerId: user.id,
      createdAt: now,
      updatedAt: now,
    };
    this.store.conversations.push(created);
    this.persistState();
    return created;
  }

  private createListing(payload: {
    title: string;
    description: string;
    category: string;
    priceCents: number;
    address: Address;
    images: ListingImage[];
  }): Listing {
    const user = this.getCurrentSession();
    if (!user) {
      throw new Error("You must sign in to create a listing");
    }

    const title = payload.title.trim();
    const description = payload.description.trim();
    const category = payload.category.trim();
    const images = payload.images
      .filter((image) => image.id && image.blobRef)
      .map((image) => ({
        ...image,
        isPrimary: Boolean(image.isPrimary),
      }));

    if (!title || !description || !category) {
      throw new Error("Missing listing details");
    }

    if (title.length > 140) {
      throw new Error("Title is too long");
    }

    if (!images.length) {
      throw new Error("At least one image is required.");
    }

    if (images.length > LISTING_IMAGE_LIMIT) {
      throw new Error(`A listing can have at most ${LISTING_IMAGE_LIMIT} images`);
    }

    if (!images.some((image) => image.isPrimary)) {
      images[0].isPrimary = true;
    }

    const parsedAddress = normalizeAddressText(payload.address);
    listingImageSchema.array().parse(images);

    const listing: Listing = {
      id: createId("listing"),
      ownerId: user.id,
      title,
      description,
      category,
      priceCents: parsePrice(payload.priceCents),
      address: parsedAddress,
      images,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: "active",
    };

    listingSchema.parse(listing);
    this.store.listings.push(listing);
    this.persistState();
    this.emitListings();

    return listing;
  }

  private updateListing(payload: { id: string; [key: string]: unknown }): Listing {
    const user = this.getCurrentSession();
    if (!user) {
      throw new Error("You must sign in");
    }

    const existingIndex = this.store.listings.findIndex(
      (listing) => listing.id === payload.id
    );
    if (existingIndex === -1) {
      throw new Error("Listing not found");
    }

    const existing = this.store.listings[existingIndex];
    if (existing.ownerId !== user.id) {
      throw new Error("Only owner can update listing");
    }

    const patch = { ...payload } as Partial<Listing> & { priceCents?: number };
    delete patch.id;

    const next: Listing = {
      ...existing,
      ...patch,
      updatedAt: Date.now(),
      id: existing.id,
      ownerId: existing.ownerId,
    };

    next.title = next.title.trim();
    next.description = next.description.trim();
    next.category = next.category.trim();
    next.address = normalizeAddressText(next.address);

    if (patch.priceCents !== undefined) {
      next.priceCents = parsePrice(patch.priceCents);
    }

    listingSchema.parse(next);
    this.store.listings[existingIndex] = next;
    this.persistState();
    this.emitListings();

    return next;
  }

  private sendMessage(payload: {
    conversationId: string;
    body: string;
  }): Message {
    const user = this.getCurrentSession();
    if (!user) {
      throw new Error("Sign in to message");
    }

    const conversation = this.store.conversations.find(
      (item) => item.id === payload.conversationId
    );
    if (!conversation) {
      throw new Error("Conversation missing");
    }

    if (conversation.ownerId !== user.id && conversation.buyerId !== user.id) {
      throw new Error("You are not part of this conversation");
    }

    const body = payload.body.trim();
    if (!body) {
      throw new Error("Message body cannot be empty");
    }

    const message: Message = {
      id: createId("msg"),
      conversationId: conversation.id,
      senderId: user.id,
      body,
      createdAt: Date.now(),
    };
    this.store.messages.push(message);
    conversation.updatedAt = message.createdAt;

    this.persistState();
    this.emitMessages(conversation.id);

    return message;
  }

  private toggleFavorite(listingId: string): { listingId: string; isFavorite: boolean } {
    const user = this.getCurrentSession();
    if (!user) {
      throw new Error("Please sign in to save favorites");
    }

    const existingIndex = this.store.favorites.findIndex(
      (favorite) =>
        favorite.userId === user.id && favorite.listingId === listingId
    );
    if (existingIndex >= 0) {
      this.store.favorites = this.store.favorites.filter(
        (favorite) => favorite.listingId !== listingId || favorite.userId !== user.id
      );
      this.persistState();
      return { listingId, isFavorite: false };
    }

    this.store.favorites.push({ userId: user.id, listingId });
    this.persistState();
    return { listingId, isFavorite: true };
  }

  async query<TName extends QueryName>(
    name: TName,
    args: QueryArgs[TName]
  ): Promise<QueryResult[TName]> {
    await this.ensureReady();

    if (name === "auth.getSession") {
      return this.getCurrentSession() as QueryResult[TName];
    }

    if (name === "listings.list") {
      return this.getListings(args) as QueryResult[TName];
    }

    if (name === "listings.getById") {
      const payload = args as { id: string };
      const listing = this.store.listings.find(
        (item) => item.id === payload.id && item.status === "active"
      );
      return (listing ?? null) as QueryResult[TName];
    }

    if (name === "conversations.listForUser") {
      const payload = args as { type: "buyer" | "seller" };
      return this.getConversations(payload.type) as QueryResult[TName];
    }

    if (name === "messages.listByConversation") {
      const payload = args as { conversationId: string };
      const messages = this.store.messages
        .filter((message) => message.conversationId === payload.conversationId)
        .sort((a, b) => a.createdAt - b.createdAt);
      return {
        conversationId: payload.conversationId,
        messages,
      } as QueryResult[TName];
    }

    if (name === "favorites.listForUser") {
      const user = this.getCurrentSession();
      if (!user) {
        return [] as QueryResult[TName];
      }

      const favorites = this.store.favorites
        .filter((item) => item.userId === user.id)
        .map((item) => item.listingId);
      return favorites as QueryResult[TName];
    }

    throw new Error(`Unhandled query ${name}`);
  }

  async mutation<TName extends MutationName>(
    name: TName,
    args: MutationArgs[TName]
  ): Promise<MutationResult[TName]> {
    await this.ensureReady();

    if (name === "auth.signUp") {
      return this.signUp(args as MutationArgs["auth.signUp"]) as MutationResult[TName];
    }

    if (name === "auth.signIn") {
      return this.signIn(args as MutationArgs["auth.signIn"]) as MutationResult[TName];
    }

    if (name === "auth.signOut") {
      this.store.sessions = [];
      this.clearSessionToken();
      await this.persistState();
      return { ok: true } as MutationResult[TName];
    }

    if (name === "listings.create") {
      return this.createListing(args as MutationArgs["listings.create"]) as MutationResult[TName];
    }

    if (name === "listings.update") {
      return this.updateListing(args as MutationArgs["listings.update"]) as MutationResult[TName];
    }

    if (name === "listings.delete") {
      const user = this.getCurrentSession();
      if (!user) {
        throw new Error("You must sign in");
      }
      const payload = args as MutationArgs["listings.delete"];
      const listing = this.store.listings.find((listing) => listing.id === payload.id);
      if (!listing) {
        throw new Error("Listing not found");
      }
      if (listing.ownerId !== user.id) {
        throw new Error("Only owner can delete listing");
      }

      this.store.listings = this.store.listings.filter((item) => item.id !== payload.id);
      this.store.favorites = this.store.favorites.filter(
        (favorite) => favorite.listingId !== payload.id
      );
      const removedConversationIds = new Set(
        this.store.conversations
          .filter((conversation) => conversation.listingId === payload.id)
          .map((conversation) => conversation.id)
      );
      this.store.conversations = this.store.conversations.filter(
        (conversation) => conversation.listingId !== payload.id
      );
      this.store.messages = this.store.messages.filter(
        (message) => !removedConversationIds.has(message.conversationId)
      );
      this.persistState();
      this.emitListings();
      return { ok: true } as MutationResult[TName];
    }

    if (name === "conversations.getOrCreateForListing") {
      return this.listOrCreateConversation(
        args as MutationArgs["conversations.getOrCreateForListing"]
      ) as MutationResult[TName];
    }

    if (name === "messages.send") {
      return this.sendMessage(
        args as MutationArgs["messages.send"]
      ) as MutationResult[TName];
    }

    if (name === "favorites.toggle") {
      const payload = args as MutationArgs["favorites.toggle"];
      return this.toggleFavorite(payload.listingId) as MutationResult[TName];
    }

    throw new Error(`Unhandled mutation ${name}`);
  }

  subscribe<TName extends SubscriptionName>(
    name: TName,
    args: SubscriptionArgs[TName],
    onData: (result: SubscriptionResult[TName]) => void
  ): () => void {
    if (name === "listings.list") {
      const id = createId("sub");
      const subscription: ListingsSubscription = {
        id,
        args,
        cb: onData as (result: QueryResult["listings.list"]) => void,
      };
      this.listeners["listings.list"].push(subscription);
      void this.query("listings.list", subscription.args)
        .then((result) => onData(result as SubscriptionResult[TName]))
        .catch(() => undefined);

      return () => {
        this.listeners["listings.list"] = this.listeners["listings.list"].filter(
          (candidate) => candidate.id !== id
        );
      };
    }

    if (name === "messages.listByConversation") {
      const id = createId("sub");
      const payload = args as QueryArgs["messages.listByConversation"];
      const subscription: MessagesSubscription = {
        id,
        args: payload,
        cb: onData as (result: QueryResult["messages.listByConversation"]) => void,
      };
      this.listeners["messages.listByConversation"].push(subscription);
      void this.query("messages.listByConversation", subscription.args)
        .then((result) => onData(result as SubscriptionResult[TName]))
        .catch(() => undefined);

      return () => {
        this.listeners["messages.listByConversation"] = this.listeners[
          "messages.listByConversation"
        ].filter((candidate) => candidate.id !== id);
      };
    }

    throw new Error(`Unhandled subscription ${name}`);
  }

  private createSeedState(): StoreShape {
    const seller: StoredUser = {
      id: seededSellerId,
      email: "seller@refinder.example",
      displayName: "Refinder Seller",
      role: "seller",
      password: "password",
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
      avatarUrl: "https://i.pravatar.cc/150?img=12",
    };

    const buyer: StoredUser = {
      id: seededBuyerId,
      email: "buyer@refinder.example",
      displayName: "Refinder Buyer",
      role: "buyer",
      password: "password",
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
      avatarUrl: "https://i.pravatar.cc/150?img=56",
    };

    return {
      users: [seller, buyer],
      sessions: [],
      listings: [seededListing, seededListingBuyer],
      conversations: [seededConversation, seededConversationCross],
      messages: seededMessages,
      favorites: [
        { userId: buyer.id, listingId: seededListing.id },
        { userId: seller.id, listingId: seededListingBuyer.id },
      ],
    };
  }
}

export const createMockConvexApi = (): RefinderApi => new MockConvexApi();
