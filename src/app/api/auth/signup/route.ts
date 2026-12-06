import { checkMutationOrigin } from '@/lib/request-security';
import { NextRequest, NextResponse } from 'next/server';
import { createUser, authenticateUser, CreateUserData } from '@/lib/auth-utils';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email('올바른 이메일 형식이 아닙니다.').max(254),
  username: z.string().min(2, '사용자명은 2자 이상이어야 합니다.').max(20, '사용자명은 20자 이하여야 합니다.').regex(/^[a-zA-Z0-9가-힣_]+$/, '사용자명 형식을 확인해주세요.'),
  password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.').refine(value => Buffer.byteLength(value, 'utf8') <= 72, '비밀번호는 72바이트 이하여야 합니다.'),
});

export async function POST(request: NextRequest) {
  const denied = checkMutationOrigin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    
    // 입력 데이터 검증
    const validatedData = signupSchema.parse(body);
    
    // 사용자 생성
    const user = await createUser(validatedData as CreateUserData);
    
    // 비밀번호 제외하고 응답
    const { password_hash, ...userWithoutPassword } = user;
    
    return NextResponse.json(
      { 
        message: '회원가입이 완료되었습니다.',
        user: userWithoutPassword,
      },
      { status: 201 }
    );
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Signup API error:', error);
    }
    
    if (error instanceof SyntaxError) return NextResponse.json({ message: '잘못된 요청입니다.' }, { status: 400 });
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          message: '입력 데이터가 올바르지 않습니다.',
          errors: error.errors 
        },
        { status: 400 }
      );
    }
    
    if (error instanceof Error) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: '회원가입 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
