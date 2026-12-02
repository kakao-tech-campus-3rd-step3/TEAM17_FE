// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import PackForm from '@/components/packform/PackForm';
import { emptyPackForm } from '@/utils/packForm';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { PackFormValues } from '@/utils/packForm';

beforeEach(() => {
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:preview'), revokeObjectURL: vi.fn() })
  );
});

const renderForm = (initial: PackFormValues = emptyPackForm(), extra = {}) => {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const onChange = vi.fn();
  renderWithProviders(
    <PackForm
      title="팩 올리기"
      submitLabel="올리기"
      initial={initial}
      initialImageUrl=""
      busy={false}
      onSubmit={onSubmit}
      onCancel={onCancel}
      onChange={onChange}
      {...extra}
    />
  );
  return { onSubmit, onCancel, onChange };
};

const nameBoxes = () => screen.getAllByRole('textbox', { name: /^구성품 \d+ 이름$/ });
const priceBoxes = () => screen.getAllByRole('textbox', { name: /^구성품 \d+ 가격$/ });
const linkBoxes = () => screen.getAllByRole('textbox', { name: /^구성품 \d+ 구매 링크$/ });
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });
const submit = () => fireEvent.click(screen.getByRole('button', { name: '올리기' }));

const filled: PackFormValues = {
  categoryId: 2,
  name: '솔로 캠핑',
  description: '',
  hashtags: [],
  items: [{ name: '텐트', price: '69900', linkUrl: 'https://www.decathlon.co.kr/p/1' }],
};

describe('PackForm', () => {
  test('필수 칸을 비운 채 올리기를 누르면 보내지 않고, 칸마다 문구가 나오고 첫 틀린 칸에 초점이 간다', async () => {
    const { onSubmit } = renderForm();
    submit();

    expect(await screen.findByText('취미를 골라 주세요')).toBeInTheDocument();
    expect(screen.getByText('팩 이름을 적어 주세요')).toBeInTheDocument();
    expect(screen.getByText('구성품을 하나 이상 적어 주세요')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '캠핑' }));
  });

  test('가격 칸에서 Enter를 누르면 새 줄이 생기고 그 이름 칸에 초점이 간다', async () => {
    renderForm();
    fireEvent.keyDown(priceBoxes()[0], { key: 'Enter' });
    await waitFor(() => expect(nameBoxes()).toHaveLength(2));
    expect(document.activeElement).toBe(nameBoxes()[1]);
  });

  test('30줄이면 Enter로도 줄이 생기지 않고 "구성품 더하기"가 꺼진다', async () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({
      name: `품목${i}`,
      price: '1',
      linkUrl: '',
    }));
    renderForm({ ...filled, items: rows });
    expect(screen.getByRole('button', { name: '＋ 구성품 더하기' })).toBeDisabled();
    fireEvent.keyDown(priceBoxes()[29], { key: 'Enter' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(nameBoxes()).toHaveLength(30);
  });

  test('한글 조합 중 Enter로는 줄이 생기지 않는다', async () => {
    renderForm();
    fireEvent.keyDown(priceBoxes()[0], { key: 'Enter', isComposing: true });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(nameBoxes()).toHaveLength(1);
  });

  test('가격 칸에 "₩69,900원"을 붙이면 "69,900"으로 보이고 합계에 더해진다', async () => {
    renderForm();
    type(priceBoxes()[0], '₩69,900원');
    expect(priceBoxes()[0]).toHaveValue('69,900');
    const summary = screen.getByRole('region', { name: '합계' });
    await waitFor(() => expect(summary).toHaveTextContent('69,900원'));
  });

  test('합계 칸: 가격이 빈 줄은 0원, 빈 줄은 개수에서 빠지고, 구매처는 링크의 쇼핑몰 수', async () => {
    renderForm({
      ...filled,
      items: [
        { name: '텐트', price: '69900', linkUrl: 'https://www.decathlon.co.kr/p/1' },
        { name: '침낭', price: '', linkUrl: 'https://www.decathlon.co.kr/p/2' },
        { name: '', price: '', linkUrl: '' },
      ],
    });
    const summary = screen.getByRole('region', { name: '합계' });
    expect(summary).toHaveTextContent('69,900원');
    expect(summary).toHaveTextContent('구성품 2개 · 구매처 1곳');
  });

  test('×는 줄을 빼고, 줄이 하나면 그 줄을 비운다', async () => {
    renderForm({
      ...filled,
      items: [filled.items[0], { name: '침낭', price: '27000', linkUrl: '' }],
    });
    fireEvent.click(screen.getAllByRole('button', { name: /^구성품 \d+ 빼기$/ })[0]);
    await waitFor(() => expect(nameBoxes()).toHaveLength(1));
    expect(nameBoxes()[0]).toHaveValue('침낭');

    fireEvent.click(screen.getByRole('button', { name: '구성품 1 빼기' }));
    await waitFor(() => expect(nameBoxes()[0]).toHaveValue(''));
    expect(nameBoxes()).toHaveLength(1);
  });

  test('링크 칸은 초점이 없으면 구매처만, 초점이 가면 전체 주소', () => {
    renderForm(filled);
    const link = linkBoxes()[0];
    expect(link).toHaveValue('decathlon.co.kr');
    fireEvent.focus(link);
    expect(link).toHaveValue('https://www.decathlon.co.kr/p/1');
    fireEvent.blur(link);
    expect(link).toHaveValue('decathlon.co.kr');
  });

  test('해시태그: 띄어쓰기·Enter로 확정, 맞지 않는 글자는 들어가지 않고, 중복은 더하지 않고, 10개면 입력칸이 꺼진다', async () => {
    renderForm();
    const input = screen.getByRole('textbox', { name: '해시태그' });
    type(input, '솔캠!');
    expect(input).toHaveValue('솔캠');
    fireEvent.keyDown(input, { key: 'Enter' });
    type(input, '솔캠');
    fireEvent.keyDown(input, { key: ' ' });
    const tags = screen.getByRole('list', { name: '해시태그' });
    expect(within(tags).getAllByRole('listitem')).toHaveLength(1);

    for (let i = 0; i < 9; i += 1) {
      type(input, `태그${i}`);
      fireEvent.keyDown(input, { key: 'Enter' });
    }
    expect(within(tags).getAllByRole('listitem')).toHaveLength(10);
    expect(input).toBeDisabled();
  });

  test('통과하면 onSubmit에 폼 값과 사진(file, imageUrl)을 넘긴다', async () => {
    const { onSubmit } = renderForm(filled);
    const file = new File(['x'], 'p.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText(/대표 사진/), { target: { files: [file] } });
    submit();
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ categoryId: 2, name: '솔로 캠핑' });
    expect(onSubmit.mock.calls[0][1]).toEqual({ imageUrl: '', file });
  });

  test('고치기 initial로 열면 값이 채워져 있고, 고치는 대로 onChange가 불린다', async () => {
    const { onChange } = renderForm(filled, { title: '팩 고치기', submitLabel: '저장' });
    expect(screen.getByRole('heading', { name: '팩 고치기' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '팩 이름' })).toHaveValue('솔로 캠핑');
    expect(screen.getByRole('button', { name: '캠핑' })).toHaveAttribute('aria-pressed', 'true');
    expect(nameBoxes()[0]).toHaveValue('텐트');
    type(screen.getByRole('textbox', { name: '팩 이름' }), '바꾼 이름');
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ name: '바꾼 이름' }))
    );
  });
});
