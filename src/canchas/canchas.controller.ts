import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { ComplejoService } from '../complejo/complejo.service.js';
import {
  CrearReservaDto,
  FiltroCanchasDto,
  FiltroFechaDto,
  IdNumerico,
} from '../complejo/validaciones.js';

@Controller('canchas')
export class CanchasController {
  constructor(private readonly complejo: ComplejoService) {}

  @Get()
  async listar(@Query() filtro: FiltroCanchasDto) {
    return await this.complejo.listarCanchas(filtro.deporte);
  }

  @Get(':id')
  async ver(@Param('id', IdNumerico) id: number) {
    return await this.complejo.obtenerCancha(id);
  }

  @Get(':id/reservas')
  async verReservas(
    @Param('id', IdNumerico) id: number,
    @Query() filtro: FiltroFechaDto,
  ) {
    return await this.complejo.listarReservas(id, filtro.fecha);
  }

  @Post(':id/reservas')
  async reservar(
    @Param('id', IdNumerico) id: number,
    @Body() datos: CrearReservaDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const reserva = await this.complejo.crearReserva(id, datos);
    res.location(`/reservas/${reserva.id}`);
    return reserva;
  }
}