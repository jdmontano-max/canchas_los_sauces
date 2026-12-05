import { BadRequestException, ParseIntPipe } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export const DEPORTES = ['futbol', 'voley', 'basquet'] as const;
export type Deporte = (typeof DEPORTES)[number];

// Convierte el :id de la ruta en número. Si no lo es, responde 400.
export const IdNumerico = new ParseIntPipe({
  exceptionFactory: () => new BadRequestException('El id debe ser un número'),
});

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const MENSAJE_FECHA = 'fecha debe tener formato AAAA-MM-DD y ser una fecha real';
const MENSAJE_HORA = 'horaInicio debe tener formato HH:mm (de 00:00 a 23:59)';

const quitarEspacios = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CrearReservaDto {
  @Transform(quitarEspacios)
  @IsString({ message: 'cliente es obligatorio y debe ser texto' })
  @IsNotEmpty({ message: 'cliente no puede estar vacío' })
  cliente: string;

  @Matches(FORMATO_FECHA, { message: MENSAJE_FECHA })
  @IsISO8601({ strict: true }, { message: MENSAJE_FECHA })
  fecha: string;

  @Matches(FORMATO_HORA, { message: MENSAJE_HORA })
  horaInicio: string;

  @IsInt({ message: 'horas debe ser un número entero' })
  @Min(1, { message: 'horas debe ser mayor que 0' })
  horas: number;
}

export class ActualizarReservaDto {
  @Matches(FORMATO_HORA, { message: MENSAJE_HORA })
  horaInicio: string;
}

export class FiltroCanchasDto {
  @IsOptional()
  @IsIn(DEPORTES, { message: 'deporte debe ser futbol, voley o basquet' })
  deporte?: Deporte;
}

export class FiltroFechaDto {
  @Matches(FORMATO_FECHA, { message: MENSAJE_FECHA })
  @IsISO8601({ strict: true }, { message: MENSAJE_FECHA })
  fecha: string;
}