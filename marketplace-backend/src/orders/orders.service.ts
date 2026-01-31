import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { OrderStatus, UserRole } from "@prisma/client";

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(clientUserId: string, serviceId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: clientUserId } });
    if (!user) throw new NotFoundException("User not found");
    if (user.role !== UserRole.CLIENT) throw new ForbiddenException("Only clients can create orders");

    const service = await this.prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException("Service not found");

    return this.prisma.order.create({
      data: {
        client: { connect: { id: clientUserId } },
        service: { connect: { id: serviceId } },
        status: OrderStatus.PENDING,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        client: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            provider: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }

  /**
   * Retorna pedidos do usuário logado:
   * - se for CLIENT: pedidos onde clientId=userId
   * - se for PROVIDER: pedidos onde service.providerId=userId
   */
  async findMyOrders(userId: string) {
    // opcional: pegar role só pra UX (não obrigatório)
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");

    const where =
      user.role === UserRole.CLIENT
        ? { clientId: userId }
        : { service: { providerId: userId } };

    return this.prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        createdAt: true,
        client: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            provider: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }

  async acceptOrder(providerUserId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { service: true },
    });

    if (!order) throw new NotFoundException("Order not found");
    if (order.service.providerId !== providerUserId)
      throw new ForbiddenException("Only provider can accept this order");

    if (order.status !== OrderStatus.PENDING)
      throw new ForbiddenException("Only PENDING orders can be accepted");

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.ACCEPTED },
      select: {
        id: true,
        status: true,
        createdAt: true,
        client: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            provider: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }

  async completeOrder(clientUserId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        id: orderId,
        clientId: clientUserId,
      },
    });

    if (!order) throw new NotFoundException("Order not found");

    if (order.status !== OrderStatus.ACCEPTED)
      throw new ForbiddenException("Only ACCEPTED orders can be completed");

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.COMPLETED },
      select: {
        id: true,
        status: true,
        createdAt: true,
        client: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            provider: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }

  async cancelOrder(userId: string, orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { service: true },
    });

    if (!order) throw new NotFoundException("Order not found");

    const isClient = order.clientId === userId;
    const isProvider = order.service.providerId === userId;

    if (!isClient && !isProvider)
      throw new ForbiddenException("Only client or provider can cancel this order");

    if (order.status === OrderStatus.COMPLETED)
      throw new ForbiddenException("Completed orders cannot be canceled");

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELED },
      select: {
        id: true,
        status: true,
        createdAt: true,
        client: { select: { id: true, name: true, email: true, role: true } },
        service: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            provider: { select: { id: true, name: true, email: true, role: true } },
          },
        },
      },
    });
  }
}
