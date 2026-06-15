import type {
  Product,
  ProductImage,
  ProductVariant,
  Inventory,
  Category,
  Collection,
} from "@prisma/client";

export type ProductWithRelations = Product & {
  images: ProductImage[];
  variants: (ProductVariant & { inventory: Inventory | null })[];
  category: Category | null;
};

export type ProductCard = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "basePrice"
  | "compareAtPrice"
  | "currency"
  | "rating"
  | "reviewCount"
  | "isLimited"
  | "isNewArrival"
  | "type"
> & {
  images: Pick<ProductImage, "url" | "alt" | "color">[];
};

export type CollectionWithProducts = Collection & {
  products: { product: ProductCard }[];
};

export interface ShopFilters {
  category?: string;
  collection?: string;
  colors?: string[];
  sizes?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  q?: string;
  page?: number;
}

// Print-on-demand editor document model
export type LayerType = "image" | "text";

export interface DesignLayer {
  id: string;
  type: LayerType;
  placement: "FRONT" | "BACK" | "LEFT_SLEEVE" | "RIGHT_SLEEVE";
  x: number; // 0..1 normalized within print area
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  // image
  src?: string;
  publicId?: string;
  // text
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  align?: "left" | "center" | "right";
}

export interface DesignDocument {
  productType: string;
  color: string;
  activePlacement: "FRONT" | "BACK" | "LEFT_SLEEVE" | "RIGHT_SLEEVE";
  layers: DesignLayer[];
}
