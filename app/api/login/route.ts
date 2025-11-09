import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return new Response(JSON.stringify({ error: 'Invalid password' }), { status: 401 });

    return new Response(JSON.stringify({ id: user.id, username: user.username }));
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
