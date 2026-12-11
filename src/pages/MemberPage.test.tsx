// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useLocation } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import MemberPage from '@/pages/MemberPage';
import { DEMO_AUTH, setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { AuthContextType } from '@/types/auth';

setupMockServer();

// 테스트 시드(seed.test.json): 회원 1(데모 계정)이 팩 9개와 후기 3개를 갖고 있다.
function SearchProbe() {
  return <output data-testid="search">{useLocation().search}</output>;
}

const renderMember = (route: string, auth?: Partial<AuthContextType>) =>
  renderWithProviders(
    <>
      <MemberPage />
      <SearchProbe />
    </>,
    { route, path: '/members/:userId', auth }
  );

const tab = (name: string) => screen.findByRole('button', { name });
const location = () => screen.findByTestId('location');
const NOT_FOUND = '404 Error!!!';

const addMinsu = () =>
  getDb().members.push({
    userId: 2,
    email: null,
    nickname: '민수',
    profileImageUrl: '',
    provider: 'EMAIL',
    bio: '',
  });

// 회원 한 명 요청을 센다.
const countMemberRequests = () => {
  const count = { value: 0 };
  server.events.on('request:start', ({ request }) => {
    if (new URL(request.url).pathname.startsWith('/api/members/')) count.value += 1;
  });
  return count;
};

describe('MemberPage', () => {
  test('로그인 없이 회원의 닉네임, 소개, 올린 팩, 쓴 후기 수를 본다', async () => {
    getDb().members[0].bio = '주말마다 달립니다';
    renderMember('/members/1');

    expect(await screen.findByRole('heading', { level: 1, name: '데모 계정' })).toBeInTheDocument();
    expect(screen.getByText('주말마다 달립니다')).toBeInTheDocument();
    expect(await tab('올린 팩 9')).toHaveAttribute('aria-pressed', 'true');
    expect(await tab('쓴 후기 3')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('[임시] 캠핑 A')).toBeInTheDocument();
    expect(
      within(await screen.findByRole('list', { name: '취미' })).getAllByRole('listitem').length
    ).toBeGreaterThan(0);
    await waitFor(() => expect(document.title).toBe('데모 계정 | 장비빨'));
  });

  test('저장한 팩 탭이 없다', async () => {
    renderMember('/members/1');
    await tab('올린 팩 9');
    // 카드마다 저장 버튼이 있어서 탭 묶음 안의 버튼만 본다.
    const tabs = within(screen.getByRole('group', { name: '데모 계정의 목록' }));
    expect(tabs.getAllByRole('button').map((button) => button.textContent)).toEqual([
      '올린 팩 9',
      '쓴 후기 3',
    ]);
  });

  test('올린 팩은 새로 올린 것부터 보인다', async () => {
    renderMember('/members/1');
    await tab('올린 팩 9');
    const hrefs = screen
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'))
      .filter((href) => href?.startsWith('/starterpack/'));
    expect(hrefs[0]).toBe('/starterpack/9');
    expect(hrefs.at(-1)).toBe('/starterpack/1');
  });

  test('쓴 후기 탭을 누르면 후기 카드가 나오고 주소가 ?tab=reviews가 된다', async () => {
    renderMember('/members/1');
    fireEvent.click(await tab('쓴 후기 3'));

    expect(screen.getByTestId('search')).toHaveTextContent('?tab=reviews');
    expect(await tab('쓴 후기 3')).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(screen.queryByText('[임시] 캠핑 A')).toBeNull());
    // 후기 카드마다 좋아요 수가 하나씩 있다.
    expect(screen.getAllByRole('img', { name: /^좋아요 / })).toHaveLength(3);
  });

  test('모르는 tab 값이면 올린 팩 탭이다', async () => {
    renderMember('/members/1?tab=saved');
    expect(await tab('올린 팩 9')).toHaveAttribute('aria-pressed', 'true');
  });

  test('글이 없는 회원은 빈 문구만 있고 버튼이 없다', async () => {
    addMinsu();
    renderMember('/members/2');

    expect(await screen.findByRole('heading', { level: 1, name: '민수' })).toBeInTheDocument();
    expect(await screen.findByText('아직 올린 팩이 없어요')).toBeInTheDocument();
    fireEvent.click(await tab('쓴 후기 0'));
    expect(await screen.findByText('아직 쓴 후기가 없어요')).toBeInTheDocument();
    // 탭 둘 말고는 누를 것이 없다.
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.queryByRole('list', { name: '취미' })).toBeNull();
  });

  test('내 번호의 주소로 오면 마이페이지의 내가 올린 팩으로 간다', async () => {
    renderMember('/members/1', DEMO_AUTH);
    expect(await location()).toHaveTextContent('/mypage?tab=mine|');
  });

  test('내 번호의 주소에 ?tab=reviews로 오면 마이페이지의 내가 쓴 후기로 간다', async () => {
    renderMember('/members/1?tab=reviews', DEMO_AUTH);
    expect(await location()).toHaveTextContent('/mypage?tab=reviews|');
  });

  // 확인이 끝나기 전에 남의 페이지 모양을 그리면, 내 페이지였을 때 화면이 한 번 바뀐다.
  test('세션을 확인하는 동안에는 닉네임을 그리지 않는다', async () => {
    renderMember('/members/1', { loading: true });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.queryByRole('heading')).toBeNull();
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  test('없는 회원은 없는 페이지 화면이다', async () => {
    renderMember('/members/999');
    expect(await screen.findByText(NOT_FOUND)).toBeInTheDocument();
  });

  test('탈퇴한 회원은 없는 페이지 화면이다', async () => {
    getDb().members[0].withdrawn = true;
    renderMember('/members/1');
    expect(await screen.findByText(NOT_FOUND)).toBeInTheDocument();
  });

  test.each(['abc', '0', '01', '1.5'])(
    '번호가 아닌 주소(%s)는 요청 없이 없는 페이지 화면이다',
    async (raw) => {
      const requests = countMemberRequests();
      renderMember(`/members/${raw}`);
      expect(await screen.findByText(NOT_FOUND)).toBeInTheDocument();
      expect(requests.value).toBe(0);
    }
  );

  test('회원 정보를 받지 못하면 다시 시도를 보인다', async () => {
    server.use(
      http.get('*/api/members/:id', () => HttpResponse.json({}, { status: 500 }), { once: true })
    );
    renderMember('/members/1');

    fireEvent.click(await screen.findByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('heading', { level: 1, name: '데모 계정' })).toBeInTheDocument();
  });

  test('후기를 받지 못해도 올린 팩 탭은 보이고 취미 줄은 없다', async () => {
    let asked = false;
    server.use(
      http.get('*/api/feeds', () => {
        asked = true;
        return HttpResponse.json({}, { status: 500 });
      })
    );
    renderMember('/members/1');

    await waitFor(() => expect(asked).toBe(true));
    expect(await tab('올린 팩 9')).toBeInTheDocument();
    expect(screen.getByText('[임시] 캠핑 A')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: '취미' })).toBeNull();
  });
});
