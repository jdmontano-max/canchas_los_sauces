import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL as string }),
});

async function main() {
  // Las 4 canchas fijas. upsert = crear si no existe, no tocar si ya existe.
  const canchas = [
    { id: 1, nombre: 'Cancha Norte', deporte: 'futbol', precioPorHora: 15.5 },
    { id: 2, nombre: 'Cancha Central', deporte: 'voley', precioPorHora: 12 },
    { id: 3, nombre: 'Cancha Sur', deporte: 'basquet', precioPorHora: 10 },
    { id: 4, nombre: 'Cancha Este', deporte: 'futbol', precioPorHora: 18 },
  ] as const;

  for (const cancha of canchas) {
    await prisma.cancha.upsert({
      where: { id: cancha.id },
      update: {},
      create: cancha,
    });
  }

  // Una reserva de ejemplo, solo si todavía no hay ninguna.
  if ((await prisma.reserva.count()) === 0) {
    await prisma.reserva.create({
      data: {
        canchaId: 1,
        cliente: 'Ana Pérez',
        fecha: '2026-11-28',
        horaInicio: '15:00',
        horas: 2,
      },
    });
  }
  console.log('Seed listo: canchas y reserva de ejemplo');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());