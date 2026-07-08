import type { Beat, License, Order, LicenseType, OrderStatus } from "@/generated/prisma/client";

export type { LicenseType, OrderStatus };

export type BeatWithLicenses = Beat & {
  licenses: License[];
};

export type BeatWithOrders = Beat & {
  licenses: License[];
  orders: Order[];
};

export type LicenseWithBeat = License & {
  beat: Beat;
};

export type OrderWithDetails = Order & {
  beat: Beat;
  license: License;
};

export interface CheckoutRequest {
  beatId: string;
  licenseId: string;
}

export interface AdminBeatInput {
  title: string;
  slug: string;
  bpm: number;
  key: string;
  genres: string[];
  tags: string[];
  description?: string;
  previewUrl: string;
  coverImage: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface UploadUrlRequest {
  filename: string;
  contentType: string;
  folder: "previews" | "covers";
}
