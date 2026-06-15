import { z } from "zod";

export const addressSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().min(7).max(20),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().or(z.literal("")),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(12),
  country: z.string().length(2).default("IN"),
  type: z.enum(["SHIPPING", "BILLING"]).default("SHIPPING"),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const reviewSchema = z.object({
  productId: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  body: z.string().max(2000).optional(),
});

export const cartItemSchema = z.object({
  variantId: z.string().cuid().optional(),
  designId: z.string().cuid().optional(),
  quantity: z.number().int().min(1).max(20),
});

export const couponSchema = z.object({
  code: z.string().min(2).max(40).toUpperCase(),
});

export const productSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().min(10),
  type: z.enum(["READY_MADE", "PRINT_ON_DEMAND"]),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  basePrice: z.number().int().min(0),
  compareAtPrice: z.number().int().min(0).optional(),
  categoryId: z.string().cuid().optional(),
  isFeatured: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isLimited: z.boolean().optional(),
});

export const couponAdminSchema = z.object({
  code: z.string().min(2).max(40),
  type: z.enum(["PERCENTAGE", "FIXED", "FREE_SHIPPING"]),
  value: z.number().int().min(0),
  minSubtotal: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().min(0).optional(),
  usageLimit: z.number().int().min(0).optional(),
  expiresAt: z.string().datetime().optional(),
});

export const designSchema = z.object({
  name: z.string().min(1).max(120),
  baseProductId: z.string().optional(),
  productType: z.enum(["READY_MADE", "PRINT_ON_DEMAND"]).default("PRINT_ON_DEMAND"),
  document: z.any(),
  previewUrl: z.string().url().optional(),
});

export const newsletterSchema = z.object({
  email: z.string().email(),
  source: z.string().optional(),
});
