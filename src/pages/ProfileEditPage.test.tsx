// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';

import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import ProfileEditPage from '@/pages/ProfileEditPage';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';
import { NICKNAME_MESSAGE } from '@/types/SignupZodSchema';

import type { User } from '@/types/AuthTypes';

// jsdom은 그림을 줄이지 못한다. 줄이기는 건너뛰고 올리기만 본다.
vi.mock('@/utils/image', () => ({ resizeImage: (file: File) => Promise.resolve(file) }));

setupMockServer();

beforeEach(() => {
  signInMock();
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:preview'), revokeObjectURL: vi.fn() })
  );
});

const ME = DEMO_AUTH.user!;

const renderEdit = (user: Partial<User> = {}) => {
  const login = vi.fn();
  const view = renderWithProviders(<ProfileEditPage />, {
    route: '/mypage/edit',
    path: '/mypage/edit',
    auth: { ...DEMO_AUTH, user: { ...ME, ...user }, login },
  });
  return { login, ...view };
};

// 보낸 요청을 "메서드 경로"로 모은다. 내 정보 고치기의 본문도 따로 모은다.
const watchRequests = () => {
  const seen: string[] = [];
  const bodies: unknown[] = [];
  server.events.on('request:start', ({ request }) => {
    const { pathname } = new URL(request.url);
    seen.push(`${request.method} ${pathname}`);
    if (request.method === 'PATCH')
      void request
        .clone()
        .json()
        .then((body) => bodies.push(body));
  });
  onTestFinished(() => server.events.removeAllListeners());
  return { seen, bodies };
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const save = () => fireEvent.click(screen.getByRole('button', { name: '저장' }));
const pickPhoto = () =>
  fireEvent.change(screen.getByLabelText('사진 바꾸기'), {
    target: { files: [new File(['x'], 'me.png', { type: 'image/png' })] },
  });
const atMyPage = () => expect(screen.getByTestId('location')).toHaveTextContent('/mypage|');

describe('ProfileEditPage', () => {
  test('지금 닉네임과 소개가 칸에 들어 있고 소개 칸에 안내 글이 없다', () => {
    renderEdit({ bio: '주말마다 달립니다' });

    expect(screen.getByRole('heading', { level: 1, name: '프로필 고치기' })).toBeInTheDocument();
    expect(document.title).toBe('프로필 고치기 | 장비빨');
    const nickname = screen.getByLabelText('닉네임');
    expect(nickname).toHaveValue('데모 계정');
    expect(nickname).toHaveAttribute('maxlength', '20');
    const bio = screen.getByLabelText('소개');
    expect(bio).toHaveValue('주말마다 달립니다');
    expect(bio).toHaveAttribute('maxlength', '50');
    expect(bio).not.toHaveAttribute('placeholder');
    expect(screen.getByText('9/50')).toBeInTheDocument();
  });

  test('닉네임과 소개를 고쳐 저장하면 로그인 정보를 바꾸고 마이페이지로 간다', async () => {
    const { bodies } = watchRequests();
    const { login } = renderEdit();
    type('닉네임', '새이름');
    type('소개', ' 주말마다 달립니다 ');
    save();

    await waitFor(atMyPage);
    expect(login).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 1, nickname: '새이름', bio: '주말마다 달립니다' })
    );
    // 소개는 앞뒤 빈칸을 떼어 보낸다.
    expect(bodies).toEqual([{ nickname: '새이름', bio: '주말마다 달립니다', profileImageUrl: '' }]);
  });

  // 데모 계정의 닉네임에는 빈칸이 있어 가입 규칙에 맞지 않는다. 바꾸지 않으면 검사하지 않는다.
  test('닉네임을 그대로 두고 소개만 고치면 규칙 오류 없이 저장된다', async () => {
    const { login } = renderEdit();
    type('소개', '소개만 고침');
    save();

    await waitFor(atMyPage);
    expect(login).toHaveBeenCalledWith(
      expect.objectContaining({ nickname: '데모 계정', bio: '소개만 고침' })
    );
  });

  test('바꾼 닉네임이 규칙에 맞지 않으면 문구를 보이고 보내지 않는다', async () => {
    const { seen } = watchRequests();
    const { login } = renderEdit();
    type('닉네임', '새 이름');
    save();

    expect(await screen.findByText(NICKNAME_MESSAGE)).toBeInTheDocument();
    expect(screen.getByLabelText('닉네임')).toHaveAttribute('aria-invalid', 'true');
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(seen).toEqual([]);
    expect(login).not.toHaveBeenCalled();
  });

  test('다른 회원이 쓰는 닉네임이면 서버 문구를 닉네임 칸 아래에 보인다', async () => {
    getDb().members.push({
      userId: 2,
      email: null,
      nickname: '장비빨',
      profileImageUrl: '',
      provider: 'EMAIL',
      bio: '',
    });
    const { login } = renderEdit();
    type('닉네임', '장비빨');
    save();

    expect(await screen.findByText('이미 사용 중인 닉네임입니다.')).toBeInTheDocument();
    expect(screen.getByLabelText('닉네임')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(login).not.toHaveBeenCalled();
  });

  test('사진을 고르면 미리 보이고, 저장하면 profile 폴더에 올린 주소를 보낸다', async () => {
    const { login, container } = renderEdit();
    pickPhoto();
    await waitFor(() =>
      expect(container.querySelector('img')).toHaveAttribute('src', 'blob:preview')
    );
    save();

    await waitFor(atMyPage);
    expect(login.mock.calls[0][0].profileImageUrl).toContain('/files/profile/');
  });

  test('사진을 고른 뒤 기본 사진으로를 누르면 올리지 않고 빈 값으로 저장한다', async () => {
    const { seen } = watchRequests();
    const { login } = renderEdit();
    pickPhoto();
    fireEvent.click(await screen.findByRole('button', { name: '기본 사진으로' }));
    save();

    await waitFor(atMyPage);
    expect(seen).toEqual(['PATCH /api/auth/me']);
    expect(login.mock.calls[0][0].profileImageUrl).toBe('');
  });

  test('사진이 없으면 기본 사진으로가 없고, 있으면 눌러서 없앨 수 있다', async () => {
    const photo = 'https://mock-uploads.local/files/profile/1-1';
    getDb().members[0].profileImageUrl = photo;
    const { login, unmount } = renderEdit({ profileImageUrl: photo });
    fireEvent.click(screen.getByRole('button', { name: '기본 사진으로' }));
    expect(screen.queryByRole('button', { name: '기본 사진으로' })).toBeNull();
    save();
    await waitFor(atMyPage);
    expect(login.mock.calls[0][0].profileImageUrl).toBe('');
    unmount();

    renderEdit();
    expect(screen.queryByRole('button', { name: '기본 사진으로' })).toBeNull();
  });

  test('저장하지 못하면 알리고 쓴 값을 그대로 둔다', async () => {
    server.use(http.patch('*/api/auth/me', () => HttpResponse.json({}, { status: 500 })));
    const { login } = renderEdit();
    type('닉네임', '새이름');
    type('소개', '쓴 소개');
    save();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '저장하지 못했어요. 다시 시도해 주세요'
    );
    expect(screen.getByLabelText('닉네임')).toHaveValue('새이름');
    expect(screen.getByLabelText('소개')).toHaveValue('쓴 소개');
    expect(screen.getByRole('button', { name: '취소' })).toBeEnabled();
    expect(login).not.toHaveBeenCalled();
  });

  test('사진을 올리지 못하면 알리고 내 정보는 보내지 않는다', async () => {
    server.use(http.post('*/api/s3/presigned-urls', () => HttpResponse.json({}, { status: 500 })));
    const { seen } = watchRequests();
    renderEdit();
    pickPhoto();
    save();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '저장하지 못했어요. 다시 시도해 주세요'
    );
    expect(seen).not.toContain('PATCH /api/auth/me');
  });

  test('보내는 동안 취소를 누를 수 없다', async () => {
    server.use(
      http.patch('*/api/auth/me', async () => {
        await delay(80);
        return HttpResponse.json(ME);
      })
    );
    renderEdit();
    save();

    await waitFor(() => expect(screen.getByRole('button', { name: '취소' })).toBeDisabled());
    await waitFor(atMyPage);
  });

  // 보낸 뒤에 고친 글은 저장되지 않은 채 화면이 넘어가며 사라진다. 보내는 동안에는 칸을 잠근다.
  test('보내는 동안 닉네임·소개·사진을 고칠 수 없고, 실패하면 다시 고칠 수 있다', async () => {
    server.use(
      http.patch('*/api/auth/me', async () => {
        await delay(80);
        return HttpResponse.json({ message: '실패' }, { status: 500 });
      })
    );
    const photo = 'https://mock-uploads.local/files/profile/1-1';
    const { container } = renderEdit({ profileImageUrl: photo });
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    save();

    await waitFor(() => expect(screen.getByLabelText('닉네임')).toBeDisabled());
    expect(screen.getByLabelText('소개')).toBeDisabled();
    expect(fileInput).toBeDisabled();
    expect(screen.getByRole('button', { name: '기본 사진으로' })).toBeDisabled();

    await screen.findByRole('alert');
    expect(screen.getByLabelText('닉네임')).toBeEnabled();
    expect(screen.getByLabelText('소개')).toBeEnabled();
    expect(fileInput).toBeEnabled();
    expect(screen.getByRole('button', { name: '기본 사진으로' })).toBeEnabled();
  });

  test('취소를 누르면 마이페이지로 간다', () => {
    const { seen } = watchRequests();
    renderEdit();
    type('소개', '버릴 글');
    fireEvent.click(screen.getByRole('button', { name: '취소' }));

    atMyPage();
    expect(seen).toEqual([]);
  });
});
