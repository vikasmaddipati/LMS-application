import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getMarketplaceProducts(tenantId: string, query: { search?: string; category?: string; type?: string }) {
    const products = await this.prisma.marketplaceProduct.findMany({
      where: {
        tenantId: tenantId || 'default',
        ...(query.category && query.category !== 'All' ? { category: { contains: query.category } } : {}),
        ...(query.type ? { productType: query.type } : {}),
        ...(query.search ? { title: { contains: query.search } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    if (products.length === 0 && !query.category && !query.search) {
      // Seed sample products
      const seedProducts = [
        {
          tenantId: tenantId || 'default',
          title: "Complete Full-Stack Web Development BootCamp 2026",
          productType: "COURSE",
          category: "Computer Science",
          price: 2499.0,
          discountPrice: 1499.0,
          rating: 4.9,
          enrolledStudents: 14250,
          instructorName: "Prof. Alex Rivera",
          thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600",
          description: "Master React 19, Next.js App Router, NestJS, and MySQL with enterprise production standards.",
          isFeatured: true,
          isTrending: true,
        },
        {
          tenantId: tenantId || 'default',
          title: "JEE Main 2026 Physics Crash Course & Test Series",
          productType: "TEST_SERIES",
          category: "Engineering Exam",
          price: 1999.0,
          discountPrice: 999.0,
          rating: 4.8,
          enrolledStudents: 8900,
          instructorName: "Dr. Sarah Chen",
          thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600",
          description: "90-day intensive crash course with 30 proctored mock exams and AI rank forecasting.",
          isFeatured: true,
          isTrending: true,
        },
        {
          tenantId: tenantId || 'default',
          title: "Organic Chemistry 15-Minute Visual Revision Notes PDF",
          productType: "NOTES",
          category: "Medical Exam",
          price: 499.0,
          discountPrice: 199.0,
          rating: 4.7,
          enrolledStudents: 4100,
          instructorName: "Dr. Rajesh Gupta",
          thumbnail: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600",
          description: "High-yield one-page reaction mechanism cheatsheets for fast last-minute revision.",
          isFeatured: false,
          isTrending: true,
        },
        {
          tenantId: tenantId || 'default',
          title: "Executive Business Leadership & Strategy Masterclass",
          productType: "COURSE",
          category: "Business Course",
          price: 2999.0,
          discountPrice: 1799.0,
          rating: 4.9,
          enrolledStudents: 6300,
          instructorName: "Elena Rostova",
          thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
          description: "Comprehensive financial modeling, venture strategy, and enterprise decision frameworks.",
          isFeatured: true,
          isTrending: true,
        },
      ];

      for (const p of seedProducts) {
        await this.prisma.marketplaceProduct.create({ data: p });
      }

      return this.prisma.marketplaceProduct.findMany({ where: { tenantId: tenantId || 'default' } });
    }

    return products;
  }


  async getProductById(productId: string) {
    const product = await this.prisma.marketplaceProduct.findUnique({
      where: { id: productId },
    });
    if (!product) throw new NotFoundException('Product not found in marketplace.');
    return product;
  }

  async addToCart(userId: string, productId: string) {
    const product = await this.getProductById(productId);
    const existing = await this.prisma.marketplaceCartItem.findFirst({
      where: { userId, productId },
    });

    if (!existing) {
      await this.prisma.marketplaceCartItem.create({
        data: {
          userId,
          productId,
          price: product.discountPrice || product.price,
        },
      });
    }

    return this.getCart(userId);
  }


  async getCart(userId: string) {
    const cartItems = await this.prisma.marketplaceCartItem.findMany({
      where: { userId },
    });

    const productIds = cartItems.map(c => c.productId);
    const products = await this.prisma.marketplaceProduct.findMany({
      where: { id: { in: productIds } },
    });

    const items = cartItems.map(ci => {
      const prod = products.find(p => p.id === ci.productId);
      const price = Number(ci.price || prod?.discountPrice || prod?.price || 0);
      return {
        cartItemId: ci.id,
        productId: ci.productId,
        title: prod?.title || "Course",
        price,
        thumbnail: prod?.thumbnail,
        instructorName: prod?.instructorName,
      };
    });

    const subtotal = Number(items.reduce((acc, i) => acc + (Number(i.price) || 0), 0).toFixed(2));
    const gstAmount = Number((subtotal * 0.18).toFixed(2));
    const totalAmount = Number((subtotal + gstAmount).toFixed(2));

    return {
      items,
      itemCount: items.length,
      subtotal,
      gstAmount,
      totalAmount,
    };

  }

  async removeFromCart(userId: string, cartItemId: string) {
    await this.prisma.marketplaceCartItem.deleteMany({
      where: { id: cartItemId, userId },
    });
    return this.getCart(userId);
  }


  async applyCoupon(code: string, subtotal: number) {
    const coupon = code.toUpperCase();
    if (coupon === 'SUMMER30') {
      const discount = Math.min(500, (subtotal * 0.3));
      return { code, valid: true, discountPct: 30, discountAmount: discount };
    }
    if (coupon === 'FIRST100') {
      return { code, valid: true, discountPct: 20, discountAmount: 100 };
    }
    throw new BadRequestException('Invalid or expired coupon code.');
  }

  async checkoutOrder(tenantId: string, userId: string, dto: { paymentMethod: string; couponCode?: string }) {
    const cart = await this.getCart(userId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty.');

    let discountAmount = 0.0;
    if (dto.couponCode) {
      const cRes = await this.applyCoupon(dto.couponCode, cart.subtotal).catch(() => null);
      if (cRes) discountAmount = cRes.discountAmount;
    }

    const finalAmount = Math.max(0, cart.totalAmount - discountAmount);

    const order = await this.prisma.marketplaceOrder.create({
      data: {
        tenantId: tenantId || 'default',
        userId,
        totalAmount: cart.subtotal,
        discountAmount,
        gstAmount: cart.gstAmount,
        finalAmount,
        paymentMethod: dto.paymentMethod || 'UPI',
        status: 'COMPLETED',
        couponCode: dto.couponCode,
      },
    });

    // Auto-create course enrollments for all items
    for (const item of cart.items) {
      await this.prisma.enrollment.create({
        data: {
          userId,
          courseId: item.productId,
          progressPct: 0.0,
        },
      }).catch(() => null);
    }

    // Clear cart
    await this.prisma.marketplaceCartItem.deleteMany({ where: { userId } });

    return {
      orderId: order.id,
      finalAmount: order.finalAmount,
      status: order.status,
      message: 'Order completed successfully! Courses added to your student portal.',
    };
  }

  async toggleWishlist(userId: string, productId: string) {
    const existing = await this.prisma.marketplaceWishlist.findFirst({
      where: { userId, productId },
    });

    if (existing) {
      await this.prisma.marketplaceWishlist.delete({ where: { id: existing.id } });
      return { inWishlist: false };
    }

    await this.prisma.marketplaceWishlist.create({ data: { userId, productId } });
    return { inWishlist: true };
  }

  async getWishlist(userId: string) {
    const list = await this.prisma.marketplaceWishlist.findMany({ where: { userId } });
    const pIds = list.map(w => w.productId);
    return this.prisma.marketplaceProduct.findMany({ where: { id: { in: pIds } } });
  }

  async compareCourses(productIds: string[]) {
    return this.prisma.marketplaceProduct.findMany({
      where: { id: { in: productIds } },
    });
  }
}
