import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // The lightest possible query to wake up a serverless Postgres instance
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'awake' });
  } catch (error) {
    console.error('Keep-alive ping failed:', error);
    return NextResponse.json({ status: 'error', message: 'Failed to reach database' }, { status: 500 });
  }
}
