import { prisma } from "@/lib/prisma";

export interface AdminStats {
  revenue: number;
  orders: number;
  products: number;
  customers: number;
  conversion: number;
  available: boolean;
}

export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [revenueAgg, orders, products, customers] = await Promise.all([
      prisma.payment.aggregate({
        where: { status: "PAID" },
        _sum: { amount: true },
      }),
      prisma.order.count(),
      prisma.product.count(),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
    ]);

    return {
      revenue: revenueAgg._sum.amount ?? 0,
      orders,
      products,
      customers,
      conversion: customers > 0 ? Math.round((orders / customers) * 100) : 0,
      available: true,
    };
  } catch {
    return {
      revenue: 0,
      orders: 0,
      products: 0,
      customers: 0,
      conversion: 0,
      available: false,
    };
  }
}

export async function getRecentOrders(limit = 8) {
  try {
    return await prisma.order.findMany({
      orderBy: { placedAt: "desc" },
      take: limit,
      include: { user: { select: { email: true } }, items: true },
    });
  } catch {
    return [];
  }
}

export async function getAdminProducts() {
  try {
    return await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        images: { take: 1, orderBy: { position: "asc" } },
        _count: { select: { variants: true } },
      },
    });
  } catch {
    return [];
  }
}

export async function getAdminOrders() {
  try {
    return await prisma.order.findMany({
      orderBy: { placedAt: "desc" },
      include: { user: { select: { email: true } }, items: true },
    });
  } catch {
    return [];
  }
}

export async function getAdminCustomers() {
  try {
    return await prisma.user.findMany({
      where: { role: "CUSTOMER" },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { orders: true } } },
    });
  } catch {
    return [];
  }
}

export async function getAdminCoupons() {
  try {
    return await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  } catch {
    return [];
  }
}
