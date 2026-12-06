import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyPage from '@/app/mypage/page';
import { CategoryStats } from '@/components/mypage/category-stats';
import { Toaster } from '@/components/ui/toaster';
import { summarizeBookmarks } from '@/lib/bookmark-summary';

const router = { push: vi.fn() };
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('next-auth/react', () => ({ useSession: () => ({ status: 'authenticated', data: { user: { id: 'test', name: 'Tester', email: 'test@example.com', createdAt: '2026-01-01T00:00:00Z' } } }) }));
vi.mock('@/components/layout/topbar', () => ({ Topbar: () => null }));
vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
const hobby = { id: 'running', title: '러닝', description: '달리기', category: 'sports', imageUrl: '/running.webp', bookmarkedAt: '2026-01-01T00:00:00Z' };
const response = (data: unknown, ok = true) => ({ ok, json: async () => ({ data, message: '삭제 실패' }) });
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => { fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('bookmark summary and display', () => {
  it('counts only categories with remaining bookmarks', () => {
    expect(summarizeBookmarks([{ category: 'art' }, { category: 'art' }])).toEqual({ stats: { art: 2 }, totalCount: 2, categoryCount: 1 });
    expect(summarizeBookmarks([])).toEqual({ stats: {}, totalCount: 0, categoryCount: 0 });
  });
  it('does not display an insight or active category for zero-valued legacy statistics', () => {
    render(<CategoryStats stats={{ sports: 0 }} totalCount={0} />);
    expect(screen.queryByText('인사이트')).toBeNull();
    expect(screen.getByText('활성 카테고리').parentElement?.textContent).toBe('0활성 카테고리');
  });
  it('refreshes after deleting the last bookmark and shows zero statistics', async () => {
    fetchMock.mockResolvedValueOnce(response([hobby])).mockResolvedValueOnce(response(null)).mockResolvedValueOnce(response([]));
    render(<MyPage />);
    await userEvent.click(await screen.findByRole('button', { name: '러닝 북마크 삭제' }));
    await screen.findByText('아직 북마크한 취미가 없습니다');
    await userEvent.click(screen.getByRole('tab', { name: '통계' }));
    expect(screen.getByText('활성 카테고리').parentElement?.textContent).toBe('0활성 카테고리');
    expect(screen.queryByText('인사이트')).toBeNull();
    expect(fetchMock.mock.calls.map(call => call[0])).toEqual(['/api/bookmarks', '/api/bookmarks/remove', '/api/bookmarks']);
  });
  it('shows a persistent load error and successfully retries', async () => {
    fetchMock.mockResolvedValueOnce(response(null, false)).mockResolvedValueOnce(response([hobby]));
    render(<MyPage />);
    await screen.findByRole('alert');
    expect(screen.queryByText('아직 북마크한 취미가 없습니다')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    await screen.findByRole('button', { name: '러닝 북마크 삭제' });
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('preserves the list and renders the shared notification when deletion fails', async () => {
    fetchMock.mockResolvedValueOnce(response([hobby])).mockResolvedValueOnce(response(null, false));
    render(<><MyPage /><Toaster /></>);
    await userEvent.click(await screen.findByRole('button', { name: '러닝 북마크 삭제' }));
    await screen.findByText('삭제 실패');
    expect(screen.getByRole('button', { name: '러닝 북마크 삭제' })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('does not report successful refresh when the reload after deletion fails', async () => {
    fetchMock.mockResolvedValueOnce(response([hobby])).mockResolvedValueOnce(response(null)).mockResolvedValueOnce(response(null, false));
    render(<MyPage />);
    await userEvent.click(await screen.findByRole('button', { name: '러닝 북마크 삭제' }));
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeTruthy();
    expect(screen.queryByText('아직 북마크한 취미가 없습니다')).toBeNull();
  });
  it('shows a loading state instead of a confirmed empty result', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    render(<MyPage />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.queryByText('아직 북마크한 취미가 없습니다')).toBeNull();
  });
});
