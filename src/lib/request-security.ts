import { NextRequest, NextResponse } from 'next/server';
export function checkMutationOrigin(request: NextRequest) {
  const expected = process.env.NEXTAUTH_URL;
  if (!expected || request.headers.get('origin') !== new URL(expected).origin)
    return NextResponse.json({ message: '허용되지 않은 요청입니다.' }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return NextResponse.json({ message: '잘못된 요청 형식입니다.' }, { status: 415 });
  return null;
}
