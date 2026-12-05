import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
} from '@nestjs/common';
import { ComplejoService } from '../complejo/complejo.service.js';
import { ActualizarReservaDto, IdNumerico } from '../complejo/validaciones.js';

@Controller('reservas')
export class ReservasController {
  constructor(private readonly complejo: ComplejoService) {}

  @Get(':id')
  async ver(@Param('id', IdNumerico) id: number) {
    return await this.complejo.obtenerReserva(id);
  }

  @Patch(':id')
  async cambiarHora(
    @Param('id', IdNumerico) id: number,
    @Body() datos: ActualizarReservaDto,
  ) {
    return await this.complejo.cambiarHora(id, datos.horaInicio);
  }

  @Delete(':id')
  @HttpCode(204)
  async cancelar(@Param('id', IdNumerico) id: number) {
    await this.complejo.cancelarReserva(id);
  }
}