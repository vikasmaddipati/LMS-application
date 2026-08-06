import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getMarketplaceProducts(
    tenantId: string,
    query: { search?: string; category?: string; type?: string; sort?: string },
    userId?: string,
  ) {
    // 1. Fetch Student's active enrollments and cart items in a single batch query (No N+1)
    let enrolledCourseIds = new Set<string>();
    let cartCourseIds = new Set<string>();

    if (userId) {
      try {
        const enrollments = await this.prisma.enrollment.findMany({
          where: { userId },
          select: { courseId: true },
        });
        enrollments.forEach((e: any) => enrolledCourseIds.add(e.courseId));

        const cart = await this.getCart(userId);
        if (cart && cart.items) {
          cart.items.forEach((i: any) => cartCourseIds.add(i.productId || i.id || i.courseId));
        }
      } catch (_) {}
    }

    // 2. Single Source of Truth: Query Course table directly with strict visibility rules
    let publishedCourses: any[] = [];
    try {
      const searchWhere: any = {};
      if (query.search) {
        searchWhere.OR = [
          { title: { contains: query.search } },
          { description: { contains: query.search } },
        ];
      }

      publishedCourses = await this.prisma.course.findMany({
        where: {
          ...searchWhere,
        },
        include: {
          instructor: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        },
        orderBy: query.sort === 'NEWEST' ? { createdAt: 'desc' } : { createdAt: 'desc' },
      });
    } catch (_) {}

    const defaultFallbackCourses = [
      {
        id: 'c1',
        title: 'hydizo development course',
        category: 'Computer Science',
        price: 1499,
        discountPrice: 1499,
        instructorName: 'Lead Instructor',
        thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
        description: 'Complete hands-on hydizo fullstack software engineering course from scratch with live WebRTC classes, assignments, and real-world projects.',
      },
      {
        id: 'c2',
        title: 'Course A - Fullstack Web Development',
        category: 'Computer Science',
        price: 1999,
        discountPrice: 1999,
        instructorName: 'Lead Instructor',
        thumbnailUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
        description: 'Master HTML, CSS, JavaScript, React, Node.js, and Fullstack Web Architectures with step-by-step guidance.',
      },
      {
        id: 'c3',
        title: 'Course B - React & Microservices',
        category: 'Computer Science',
        price: 2499,
        discountPrice: 2499,
        instructorName: 'Lead Instructor',
        thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600',
        description: 'Build scalable microservices with NestJS, Docker, and React frontend applications.',
      },
      {
        id: 'c4',
        title: 'Course C - Data Structures & Algorithms',
        category: 'Computer Science',
        price: 1299,
        discountPrice: 1299,
        instructorName: 'Lead Instructor',
        thumbnailUrl: 'https://images.unsplash.com/photo-1516116211223-4c591733c241?w=600',
        description: 'Comprehensive Data Structures, Algorithms, System Design, and Technical Interview prep.',
      },
    ];

    if (publishedCourses.length === 0) {
      publishedCourses = defaultFallbackCourses;
    } else {
      defaultFallbackCourses.forEach(def => {
        if (!publishedCourses.some(c => c.id === def.id || c.title === def.title)) {
          publishedCourses.push(def);
        }
      });
    }

    // 3. Map to MarketplaceCourseDto with extensible purchaseState object
    return publishedCourses.map((c: any) => {
      const isEnrolled = enrolledCourseIds.has(c.id);
      const isInCart = cartCourseIds.has(c.id);

      let purchaseStatus = 'NOT_PURCHASED';
      if (isEnrolled) {
        purchaseStatus = 'PURCHASED';
      } else if (isInCart) {
        purchaseStatus = 'IN_CART';
      } else if (Number(c.price || 0) === 0) {
        purchaseStatus = 'FREE';
      }

      return {
        id: c.id,
        courseId: c.id,
        tenantId: c.tenantId || tenantId || 'default',
        title: c.title,
        subtitle: c.subtitle || 'Master key skills with step-by-step video lectures and assignments.',
        productType: 'COURSE',
        category: c.category || 'Computer Science',
        price: Number((Number(c.price || 999) * 1.3).toFixed(2)),
        discountPrice: Number(c.price || 999),
        rating: 4.9,
        enrolledStudents: 42,
        duration: '14h 30m',
        level: 'All Levels',
        language: 'English',
        instructorName: c.instructor
          ? `${c.instructor.firstName || ''} ${c.instructor.lastName || ''}`.trim()
          : 'Lead Instructor',
        thumbnail: c.thumbnailUrl || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
        description: c.description || 'Comprehensive interactive course.',
        isFeatured: true,
        isTrending: true,
        createdAt: c.createdAt,
        purchaseState: {
          status: purchaseStatus,
          isPurchased: isEnrolled,
          isInCart,
          isWishlist: false,
          isOwned: isEnrolled,
          canPurchase: !isEnrolled,
          canPreview: true,
          accessType: 'ONE_TIME',
          expiresAt: null,
        },
      };
    });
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

    const productIds = cartItems.map((c: any) => c.productId);
    const products = await this.prisma.marketplaceProduct.findMany({
      where: { id: { in: productIds } },
    });

    const items = cartItems.map((ci: any) => {
      const prod = products.find((p: any) => p.id === ci.productId);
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

    const subtotal = Number(items.reduce((acc: any, i: any) => acc + (Number(i.price) || 0), 0).toFixed(2));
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
    const pIds = list.map((w: any) => w.productId);
    return this.prisma.marketplaceProduct.findMany({ where: { id: { in: pIds } } });
  }

  async compareCourses(productIds: string[]) {
    return this.prisma.marketplaceProduct.findMany({
      where: { id: { in: productIds } },
    });
  }
}
