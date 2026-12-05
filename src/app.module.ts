import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { CanchasController } from './canchas/canchas.controller.js';
import { ComplejoService } from './complejo/complejo.service.js';
import { ReservasController } from './reservas/reservas.controller.js';
import { PrismaService } from './prisma/prisma.service.js';

@Module({
  controllers: [CanchasController, ReservasController],
  providers: [
    ComplejoService,
    {
      // Validación global: rechaza datos mal escritos y campos desconocidos con 400.
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        stopAtFirstError: true,
      }),
    },
    PrismaService,
  ],
})
export class AppModule {}