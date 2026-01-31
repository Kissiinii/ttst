import { Body, Controller, Delete, Get, Param, Post, UseGuards, Req } from "@nestjs/common";
import { ServicesService } from "./services.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("services")
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  findAll() {
    return this.servicesService.findAll();
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.servicesService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Req() req: any,
    @Body() body: { title: string; description: string; price: number }
  ) {
    return this.servicesService.create(req.user.sub, {
      title: body.title,
      description: body.description,
      price: body.price,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Req() req: any, @Param("id") id: string) {
    return this.servicesService.delete(req.user.sub, id);
  }
}
