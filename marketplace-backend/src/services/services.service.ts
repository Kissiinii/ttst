import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { UserRole } from "@prisma/client";

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async create(
    providerUserId: string,
    data: { title: string; description: string; price: number }
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: providerUserId } });
    if (!user) throw new NotFoundException("User not found");
    if (user.role !== UserRole.PROVIDER) throw new ForbiddenException("Only providers can create services");

    return this.prisma.service.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        provider: { connect: { id: providerUserId } },
      },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        providerId: true,
        createdAt: true,
      },
    });
  }

  findAll() {
    return this.prisma.service.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        providerId: true,
        createdAt: true,
      },
    });
  }

  findById(id: string) {
    return this.prisma.service.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        providerId: true,
        createdAt: true,
      },
    });
  }

  async delete(providerUserId: string, serviceId: string) {
    const service = await this.prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException("Service not found");
    if (service.providerId !== providerUserId) throw new ForbiddenException("You can only delete your own services");

    return this.prisma.service.delete({
      where: { id: serviceId },
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        providerId: true,
        createdAt: true,
      },
    });
  }
}
