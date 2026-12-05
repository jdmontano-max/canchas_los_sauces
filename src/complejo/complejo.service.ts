import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Cancha, Deporte, Reserva } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type DatosReserva = Omit<Reserva, 'id' | 'canchaId'>;

const MINUTOS_DEL_DIA = 24 * 60;

// El número más grande que cabe en un Int de PostgreSQL. Un id mayor no puede existir.
const ID_MAXIMO = 2_147_483_647;

const aMinutos = (hora: string): number => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

const aHora = (minutos: number): string =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

@Injectable()
export class ComplejoService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- Canchas (solo lectura) ----------

  listarCanchas(deporte?: Deporte): Promise<Cancha[]> {
    // Si deporte es undefined, Prisma ignora el filtro y devuelve todas.
    return this.prisma.cancha.findMany({
      where: { deporte },
      orderBy: { id: 'asc' },
    });
  }

  async obtenerCancha(id: number): Promise<Cancha> {
    const cancha =
      Math.abs(id) > ID_MAXIMO
        ? null
        : await this.prisma.cancha.findUnique({ where: { id } });
    if (!cancha) throw new NotFoundException(`No existe la cancha ${id}`);
    return cancha;
  }

  async listarReservas(canchaId: number, fecha: string): Promise<Reserva[]> {
    await this.obtenerCancha(canchaId); // 404 si la cancha no existe
    return this.prisma.reserva.findMany({
      where: { canchaId, fecha },
      orderBy: { horaInicio: 'asc' },
    });
  }

  // ---------- Reservas ----------

  async crearReserva(canchaId: number, datos: DatosReserva): Promise<Reserva> {
    await this.obtenerCancha(canchaId);
    await this.verificarHorario(
      canchaId,
      datos.fecha,
      datos.horaInicio,
      datos.horas,
    );
    return this.prisma.reserva.create({ data: { canchaId, ...datos } });
  }

  async obtenerReserva(id: number): Promise<Reserva> {
    const reserva =
      Math.abs(id) > ID_MAXIMO
        ? null
        : await this.prisma.reserva.findUnique({ where: { id } });
    if (!reserva) throw new NotFoundException(`No existe la reserva ${id}`);
    return reserva;
  }

  async cambiarHora(id: number, horaInicio: string): Promise<Reserva> {
    const reserva = await this.obtenerReserva(id);
    await this.verificarHorario(
      reserva.canchaId,
      reserva.fecha,
      horaInicio,
      reserva.horas,
      reserva.id, // la reserva no se cruza consigo misma
    );
    return this.prisma.reserva.update({ where: { id }, data: { horaInicio } });
  }

  async cancelarReserva(id: number): Promise<void> {
    await this.obtenerReserva(id); // 404 si no existe
    await this.prisma.reserva.delete({ where: { id } });
  }

  // ---------- Regla de negocio: no se cruzan horarios ----------

  private async verificarHorario(
    canchaId: number,
    fecha: string,
    horaInicio: string,
    horas: number,
    ignorarId?: number,
  ): Promise<void> {
    const inicio = aMinutos(horaInicio);
    const fin = inicio + horas * 60;

    if (fin > MINUTOS_DEL_DIA) {
      throw new BadRequestException('La reserva no puede pasar de las 24:00');
    }

    // Reservas de esa cancha y esa fecha (menos la que se está cambiando).
    const otras = await this.prisma.reserva.findMany({
      where: {
        canchaId,
        fecha,
        id: ignorarId === undefined ? undefined : { not: ignorarId },
      },
    });

    // Dos tramos se cruzan si cada uno empieza antes de que termine el otro.
    // Si uno termina justo cuando empieza el otro, NO se cruzan.
    const cruces = otras
      .map((o) => {
        const otroInicio = aMinutos(o.horaInicio);
        const otroFin = otroInicio + o.horas * 60;
        return {
          desde: Math.max(inicio, otroInicio),
          hasta: Math.min(fin, otroFin),
        };
      })
      .filter((c) => c.desde < c.hasta)
      .sort((a, b) => a.desde - b.desde);

    if (cruces.length > 0) {
      const { desde, hasta } = cruces[0];
      throw new ConflictException(
        `Los horarios se cruzan de ${aHora(desde)} a ${aHora(hasta)}`,
      );
    }
  }
}