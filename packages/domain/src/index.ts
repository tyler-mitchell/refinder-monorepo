import { z } from "zod";

export type UserRole = "buyer" | "seller";

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: number;
}

export interface Address {
  latitude: number;
  longitude: number;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  formatted: string;
}

export interface ListingImage {
  id: string;
  blobRef: string;
  isPrimary: boolean;
}

export interface Listing {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  category: string;
  priceCents: number;
  address: Address;
  images: ListingImage[];
  createdAt: number;
  updatedAt: number;
  status: "active" | "archived";
}

export interface Conversation {
  id: string;
  listingId: string;
  ownerId: string;
  buyerId: string;
  createdAt: number;
  updatedAt: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: number;
}

export interface SessionUser extends User {
  role: UserRole;
}

export const addressSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  line1: z.string().default(""),
  city: z.string(),
  state: z.string(),
  postalCode: z.string().default(""),
  country: z.string().default("United States"),
  formatted: z.string(),
});

export const listingImageSchema = z.object({
  id: z.string(),
  blobRef: z.string(),
  isPrimary: z.boolean(),
});

export const listingSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  priceCents: z.number().nonnegative(),
  address: addressSchema,
  images: z.array(listingImageSchema),
  createdAt: z.number(),
  updatedAt: z.number(),
  status: z.union([z.literal("active"), z.literal("archived")]),
});
