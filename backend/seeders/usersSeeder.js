import bcrypt from 'bcrypt';
import { User } from '../models/index.js';

export async function seedUsers() {
  const users = [
    { name: 'root', email: 'root@gmail.com', password: 'root' },
    {
      name: 'lautaro',
      email: 'lautaroszutner@gmail.com',
      password: 'lautaro123',
    },
    { name: 'admin', email: 'admin@gmail.com', password: 'admin123' },
  ];

  for (const user of users) {
    const password = await bcrypt.hash(user.password, 10);
    await User.findOrCreate({
      where: { email: user.email },
      defaults: { ...user, password },
    });
  }

  console.log('✔ Usuarios insertados o ya existentes.');
}
