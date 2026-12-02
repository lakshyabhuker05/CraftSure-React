import { NextResponse } from 'next/server';
import { computePlatformAnalytics } from '@/lib/services/analyticsService';

export async function GET() {
  const analytics = computePlatformAnalytics();
  return NextResponse.json(analytics);
}
