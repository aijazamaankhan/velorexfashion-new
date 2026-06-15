import { NextResponse } from "next/server";
import { getShopProducts } from "@/lib/queries/products";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const result = await getShopProducts({
    category: searchParams.get("category") ?? undefined,
    collection: searchParams.get("collection") ?? undefined,
    q: searchParams.get("q") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    colors: searchParams.get("colors")?.split(","),
    sizes: searchParams.get("sizes")?.split(","),
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
  });
  return NextResponse.json(result);
}
