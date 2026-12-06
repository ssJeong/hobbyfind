import { hobbies } from '@/lib/data/hobbies';
import { checkMutationOrigin } from '@/lib/request-security';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { addBookmark, removeBookmark } from '@/lib/bookmark-utils';
import { z } from 'zod';

const toggleBookmarkSchema = z.object({
  saved: z.boolean(),
  hobbyId: z.string().refine(id => hobbies.some(hobby => hobby.id === id), '존재하지 않는 취미입니다.'),
});

export async function POST(request: NextRequest) {
  const denied = checkMutationOrigin(request);
  if (denied) return denied;
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: '로그인이 필요합니다.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { hobbyId, saved } = toggleBookmarkSchema.parse(body);

    if (saved) await addBookmark(session.user.id, hobbyId);
    else await removeBookmark(session.user.id, hobbyId);
    const isBookmarked = saved;
    
    return NextResponse.json({
      success: true,
      isBookmarked,
      message: isBookmarked ? '북마크에 추가되었습니다.' : '북마크에서 제거되었습니다.',
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error toggling bookmark:', error);
    }
    
    if (error instanceof SyntaxError) return NextResponse.json({ message: '잘못된 요청입니다.' }, { status: 400 });
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false,
          message: '잘못된 요청입니다.',
          errors: error.errors 
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { 
        success: false,
        message: error instanceof Error ? error.message : '북마크 상태를 변경할 수 없습니다.' 
      },
      { status: 500 }
    );
  }
}
