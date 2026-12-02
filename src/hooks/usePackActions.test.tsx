// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test, vi } from 'vitest';

import { usePackActions } from '@/hooks/usePackActions';
import { useStarterPack, useStarterPackById } from '@/hooks/useStarterPacks';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { PackFormValues } from '@/utils/packForm';

vi.mock('@/utils/image', () => ({ resizeImage: (file: File) => Promise.resolve(file) }));

setupMockServer();

const values: PackFormValues = {
  categoryId: 3,
  name: '러닝 첫 구성',
  description: '',
  hashtags: [],
  items: [{ name: '러닝화', price: '89000', linkUrl: '' }],
};

function Probe({ act }: { act: (actions: ReturnType<typeof usePackActions>) => void }) {
  const actions = usePackActions();
  const { starterPack: packs } = useStarterPack();
  const one = useStarterPackById(2);
  return (
    <>
      <output data-testid="count">{packs.length}</output>
      <output data-testid="created">{actions.create.data?.id}</output>
      <output data-testid="notFound">{String(one.notFound)}</output>
      <button onClick={() => act(actions)}>실행</button>
    </>
  );
}

describe('usePackActions', () => {
  test('팩을 올리면 새 팩을 돌려주고 팩 목록을 다시 받는다', async () => {
    signInMock();
    renderWithProviders(
      <Probe
        act={({ create }) => create.mutate({ values, photo: { imageUrl: '', file: null } })}
      />,
      { auth: DEMO_AUTH }
    );
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('9'));
    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('10'));
    expect(screen.getByTestId('created')).toHaveTextContent('10');
  });

  test('대표 사진 파일이 있으면 packs 폴더로 올리고 그 주소로 보낸다', async () => {
    signInMock();
    const bodies: unknown[] = [];
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST' && request.url.endsWith('/api/starterPack/packs'))
        bodies.push(await request.clone().json());
    });
    const file = new File(['abc'], 'p.jpg', { type: 'image/jpeg' });
    renderWithProviders(
      <Probe act={({ create }) => create.mutate({ values, photo: { imageUrl: '', file } })} />,
      { auth: DEMO_AUTH }
    );
    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(bodies).toHaveLength(1));
    expect((bodies[0] as { mainImageUrl: string }).mainImageUrl).toMatch(
      /^https:\/\/mock-uploads\.local\/files\/packs\//
    );
    server.events.removeAllListeners();
  });

  test('지우면 그 팩 상세가 없는 팩이 된다', async () => {
    signInMock();
    renderWithProviders(<Probe act={({ remove }) => remove.mutate({ id: 2 })} />, {
      auth: DEMO_AUTH,
    });
    await waitFor(() => expect(screen.getByTestId('notFound')).toHaveTextContent('false'));
    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(screen.getByTestId('notFound')).toHaveTextContent('true'));
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('8'));
  });

  test('useStarterPackById는 404면 notFound가 true이고, 다른 오류면 false다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/starterPack/packs/2', () => HttpResponse.json({}, { status: 500 })));
    renderWithProviders(<Probe act={() => {}} />);
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('9'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByTestId('notFound')).toHaveTextContent('false');
  });

  test('지우기 성공 콜백은 그 팩이 404가 되어 부르는 화면이 사라지기 전에 불린다', async () => {
    signInMock();
    const done = vi.fn();
    function Deleter() {
      const { remove } = usePackActions();
      return <button onClick={() => remove.mutate({ id: 2 }, { onSuccess: done })}>지우기</button>;
    }
    // 실제 팩 상세처럼, 팩이 404가 되면 지우기 버튼이 있는 부분이 사라진다.
    function Page() {
      const { notFound, loaded } = useStarterPackById(2);
      if (notFound) return <p>404</p>;
      return loaded ? <Deleter /> : null;
    }
    renderWithProviders(<Page />, { auth: DEMO_AUTH });
    fireEvent.click(await screen.findByRole('button', { name: '지우기' }));
    await screen.findByText('404');
    expect(done).toHaveBeenCalled();
  });
});
