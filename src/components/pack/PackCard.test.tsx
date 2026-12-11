// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, onTestFinished, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import PackCard from '@/components/pack/PackCard';
import seed from '@/mocks/fixtures/seed.test.json';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

const pack2 = toStarterPack(seed.packs[1]);

// 목 서버가 받은 요청을 "메서드 경로"로 모은다.
const watchRequests = () => {
  const seen: string[] = [];
  server.events.on('request:start', ({ request }) => {
    seen.push(`${request.method} ${new URL(request.url).pathname}`);
  });
  onTestFinished(() => server.events.removeAllListeners());
  return seen;
};

const saveButton = () => screen.getByRole('button', { name: `${pack2.name} 저장` });

describe('PackCard', () => {
  setupMockServer();

  test('카드는 팩 상세로 가는 링크 하나다', () => {
    renderWithProviders(<PackCard pack={pack2} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/starterpack/2');
  });

  test('구성품 수, 제목, 합계, 구매처 수, 작성자, 저장 수를 보여 준다', () => {
    renderWithProviders(<PackCard pack={pack2} />);

    const text = screen.getByRole('link').textContent;
    ['구성품 3개', '[임시] 캠핑 B', '155,000원', '구매처 3곳', '데모 계정', '저장 1'].forEach(
      (part) => expect(text).toContain(part)
    );
  });

  test('후기가 있으면 후기 수를, 없으면 아무것도', () => {
    const withReview = renderWithProviders(<PackCard pack={{ ...pack2, reviewCount: 1 }} />);
    expect(withReview.container.textContent).toContain('후기 1개');

    const noReview = renderWithProviders(<PackCard pack={pack2} />);
    expect(noReview.container.textContent).not.toContain('후기');
  });

  test('대표 사진이 있으면 그 사진을 그린다', () => {
    const withPhoto = renderWithProviders(
      <PackCard pack={{ ...pack2, mainImageUrl: 'https://example.com/a.jpg' }} />
    );
    expect(
      withPhoto.container.querySelector('img[src="https://example.com/a.jpg"]')
    ).not.toBeNull();

    const noPhoto = renderWithProviders(<PackCard pack={pack2} />);
    expect(noPhoto.container.querySelector('img[src=""]')).toBeNull();
  });

  test('대표 사진이 없으면 취미 아이콘을, 모르는 취미면 아이콘 없이 빈 칸을 그린다', () => {
    // 저장 버튼의 아이콘도 svg라서 카드 링크 안(사진 자리)에서만 찾는다.
    const knownHobby = renderWithProviders(<PackCard pack={pack2} />);
    expect(screen.getByRole('link').querySelector('svg')).not.toBeNull();
    knownHobby.unmount();

    renderWithProviders(<PackCard pack={{ ...pack2, categoryId: 999 }} />);
    expect(screen.getByRole('link').querySelector('svg')).toBeNull();
  });

  test('저장 버튼은 팩 이름을 달고 카드 링크 밖에 있다', () => {
    renderWithProviders(<PackCard pack={pack2} />);

    expect(saveButton().closest('a')).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  test('저장한 팩이면 눌린 상태다', () => {
    const saved = renderWithProviders(<PackCard pack={{ ...pack2, isBookmarked: true }} />);
    expect(saveButton()).toHaveAttribute('aria-pressed', 'true');
    saved.unmount();

    renderWithProviders(<PackCard pack={{ ...pack2, isBookmarked: false }} />);
    expect(saveButton()).toHaveAttribute('aria-pressed', 'false');
  });

  test('로그인한 회원이 누르면 저장 요청을 보내고 상세로 가지 않는다', async () => {
    signInMock();
    const seen = watchRequests();
    renderWithProviders(<PackCard pack={pack2} />, { route: '/', path: '/', auth: DEMO_AUTH });

    fireEvent.click(saveButton());

    await waitFor(() => expect(seen).toContain(`POST /api/starterPack/packs/${pack2.id}/bookmark`));
    expect(screen.queryByTestId('location')).toBeNull();
  });

  test('로그인하지 않고 누르면 요청 없이 로그인 화면으로 간다', () => {
    const seen = watchRequests();
    renderWithProviders(<PackCard pack={pack2} />, { route: '/', path: '/' });

    fireEvent.click(saveButton());

    expect(screen.getByTestId('location')).toHaveTextContent('/login|/');
    expect(seen).toEqual([]);
  });
});
