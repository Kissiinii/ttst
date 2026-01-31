import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ valida e limpa payloads
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove campos extras
      forbidNonWhitelisted: true, // erro se mandar campos extras
      transform: true, // converte tipos quando possível (ex: "150" -> 150)
    }),
  );

  app.enableCors({
    origin: ["http://localhost:3001"],
    credentials: true,
  });

  await app.listen(3000);
}
bootstrap();
