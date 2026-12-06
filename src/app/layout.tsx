import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';
import { AuthProvider } from '@/components/auth/auth-provider';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'HobbyFind - 새로운 취미를 발견하세요',
  description: '운동형, 지능형, 예술형 취미 중에서 당신에게 맞는 취미를 찾아보세요. 로그인하면 관심 있는 취미를 북마크하고 관리할 수 있습니다.',
  keywords: '취미, 취미 추천, 운동형 취미, 지능형 취미, 예술형 취미, 북마크',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className="antialiased"
      >
        <Providers><AuthProvider>{children}<Toaster /></AuthProvider></Providers>
      </body>
    </html>
  );
}
