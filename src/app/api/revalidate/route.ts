import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret') || req.headers.get('x-revalidation-secret');
  if (!secret || secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json(
      { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid revalidation secret' } },
      { status: 401 }
    );
  }

  const body = await req.json();
  if (body.path) revalidatePath(body.path);
  if (Array.isArray(body.paths)) {
    for (const p of body.paths) revalidatePath(p);
  }
  if (Array.isArray(body.tags)) {
    for (const t of body.tags) revalidateTag(t);
  }

  return NextResponse.json({
    revalidated: true,
    path: body.path || null,
    timestamp: new Date().toISOString(),
  });
}
