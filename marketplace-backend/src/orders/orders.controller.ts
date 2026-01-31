import { Body, Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { OrdersService } from "./orders.service";

@UseGuards(JwtAuthGuard)
@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Req() req: any, @Body() body: { serviceId: string }) {
    return this.ordersService.create(req.user.sub, body.serviceId);
  }

  @Get("me")
  myOrders(@Req() req: any) {
    return this.ordersService.findMyOrders(req.user.sub);
  }

  @Post(":id/accept")
  accept(@Req() req: any, @Param("id") id: string) {
    return this.ordersService.acceptOrder(req.user.sub, id);
  }

  @Post(":id/complete")
  complete(@Req() req: any, @Param("id") id: string) {
    return this.ordersService.completeOrder(req.user.sub, id);
  }

  @Post(":id/cancel")
  cancel(@Req() req: any, @Param("id") id: string) {
    return this.ordersService.cancelOrder(req.user.sub, id);
  }
}
