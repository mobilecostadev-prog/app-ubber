import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // 1. Criar usuário admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ubber.com' },
    update: {},
    create: {
      email: 'admin@ubber.com',
      password: 'admin123',
      name: 'Administrador Ubber',
      phone: '(11) 99999-0000',
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin criado: ${admin.email}`);

  // 2. Criar passageiros
  const passenger1 = await prisma.user.create({
    data: {
      email: 'joao.silva@email.com',
      password: 'senha123',
      name: 'João Silva',
      phone: '(11) 98888-1111',
      role: 'PASSENGER',
    },
  });
  const passenger2 = await prisma.user.create({
    data: {
      email: 'maria.santos@email.com',
      password: 'senha123',
      name: 'Maria Santos',
      phone: '(11) 97777-2222',
      role: 'PASSENGER',
    },
  });
  console.log(`✅ Passageiros criados: ${passenger1.name}, ${passenger2.name}`);

  // 3. Criar motoristas
  const driver1 = await prisma.user.create({
    data: {
      email: 'carlos.motorista@email.com',
      password: 'senha123',
      name: 'Carlos Motorista',
      phone: '(11) 96666-3333',
      role: 'DRIVER',
    },
  });
  const driver2 = await prisma.user.create({
    data: {
      email: 'ana.condutora@email.com',
      password: 'senha123',
      name: 'Ana Condutora',
      phone: '(11) 95555-4444',
      role: 'DRIVER',
    },
  });
  console.log(`✅ Motoristas criados: ${driver1.name}, ${driver2.name}`);

  // 4. Criar DriverProfiles
  const driverProfile1 = await prisma.driverProfile.create({
    data: {
      userId: driver1.id,
      license: 'ABC-1234',
      isOnline: true,
      rating: 4.8,
    },
  });
  const driverProfile2 = await prisma.driverProfile.create({
    data: {
      userId: driver2.id,
      license: 'XYZ-5678',
      isOnline: false,
      rating: 4.5,
    },
  });
  console.log(`✅ DriverProfiles criados`);

  // 5. Criar Veículos
  await prisma.vehicle.create({
    data: {
      driverId: driverProfile1.id,
      plate: 'ABC-1234',
      model: 'Corolla',
      color: 'Prata',
      year: 2022,
    },
  });
  await prisma.vehicle.create({
    data: {
      driverId: driverProfile2.id,
      plate: 'XYZ-5678',
      model: 'Civic',
      color: 'Preto',
      year: 2021,
    },
  });
  console.log(`✅ Veículos criados`);

  // 6. Criar corridas
  const ride1 = await prisma.ride.create({
    data: {
      status: 'COMPLETED',
      origin: 'Avenida Paulista, São Paulo - SP',
      destination: 'Ibirapuera, São Paulo - SP',
      originLat: -23.5615,
      originLng: -46.6543,
      destLat: -23.5891,
      destLng: -46.6572,
      distanceKm: 4.5,
      price: 35.50,
      passengerId: passenger1.id,
      driverId: driver1.id,
    },
  });

  const ride2 = await prisma.ride.create({
    data: {
      status: 'COMPLETED',
      origin: 'Shopping Ibirapuera, São Paulo - SP',
      destination: 'Mercadão Municipal, São Paulo - SP',
      originLat: -23.5891,
      originLng: -46.6572,
      destLat: -23.5505,
      destLng: -46.6333,
      distanceKm: 6.2,
      price: 48.20,
      passengerId: passenger2.id,
      driverId: driver2.id,
    },
  });

  const ride3 = await prisma.ride.create({
    data: {
      status: 'IN_PROGRESS',
      origin: 'Estação Luz, São Paulo - SP',
      destination: 'Avenida Faria Lima, São Paulo - SP',
      originLat: -23.5324,
      originLng: -46.6296,
      destLat: -23.5615,
      destLng: -46.6854,
      distanceKm: 8.1,
      price: null,
      passengerId: passenger1.id,
      driverId: driver1.id,
    },
  });

  const ride4 = await prisma.ride.create({
    data: {
      status: 'REQUESTED',
      origin: 'Hospital das Clínicas, São Paulo - SP',
      destination: 'Avenida Paulista, São Paulo - SP',
      originLat: -23.5475,
      originLng: -46.6611,
      destLat: -23.5615,
      destLng: -46.6543,
      distanceKm: null,
      price: null,
      passengerId: passenger2.id,
      driverId: null,
    },
  });
  console.log(`✅ Corridas criadas`);

  // 7. Criar pagamentos
  await prisma.payment.create({
    data: {
      rideId: ride1.id,
      userId: passenger1.id,
      amount: 35.50,
      status: 'COMPLETED',
      method: 'credit_card',
    },
  });
  await prisma.payment.create({
    data: {
      rideId: ride2.id,
      userId: passenger2.id,
      amount: 48.20,
      status: 'COMPLETED',
      method: 'pix',
    },
  });
  await prisma.payment.create({
    data: {
      rideId: ride3.id,
      userId: passenger1.id,
      amount: 0,
      status: 'PENDING',
      method: 'credit_card',
    },
  });
  console.log(`✅ Pagamentos criados`);

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('\n📋 Credenciais de acesso:');
  console.log('   Admin: admin@ubber.com / admin123');
  console.log('   Passageiro: joao.silva@email.com / senha123');
  console.log('   Motorista: carlos.motorista@email.com / senha123');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
