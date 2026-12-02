// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import ReviewForm from '@/components/packdetail/ReviewForm';
import { renderWithProviders } from '@/test/renderWithProviders';

// jsdom에는 미리보기 주소를 만드는 함수가 없다.
beforeEach(() => {
  let n = 0;
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: vi.fn(() => `blob:preview-${++n}`),
      revokeObjectURL: vi.fn(),
    })
  );
});

const renderForm = (props: Partial<Parameters<typeof ReviewForm>[0]> = {}) => {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  renderWithProviders(
    <ReviewForm
      submitLabel="등록"
      layout="wide"
      busy={false}
      onSubmit={onSubmit}
      onCancel={onCancel}
      {...props}
    />
  );
  return { onSubmit, onCancel };
};

const text = () => screen.getByRole('textbox', { name: '후기' });
const submit = () => screen.getByRole('button', { name: '등록' });
const photo = new File(['x'], 'p.jpg', { type: 'image/jpeg' });

describe('ReviewForm', () => {
  test('글이 비었거나 공백뿐이거나 500자를 넘으면 등록이 꺼진다', () => {
    renderForm();
    expect(submit()).toBeDisabled();
    fireEvent.change(text(), { target: { value: '   ' } });
    expect(submit()).toBeDisabled();
    fireEvent.change(text(), { target: { value: 'a'.repeat(501) } });
    expect(submit()).toBeDisabled();
    expect(screen.getByText('501/500')).toHaveAttribute('data-over', 'true');
    fireEvent.change(text(), { target: { value: 'a'.repeat(500) } });
    expect(submit()).toBeEnabled();
  });

  test('사진을 고르면 미리보기와 "사진 빼기"가 생기고, 빼면 고르기 칸으로 돌아간다', () => {
    const { container } = (() => {
      renderForm();
      return { container: document.body };
    })();
    fireEvent.change(screen.getByLabelText(/사진 한 장/), { target: { files: [photo] } });
    expect(container.querySelector('img[src="blob:preview-1"]')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '사진 빼기' }));
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByLabelText(/사진 한 장/)).toBeInTheDocument();
  });

  test('등록하면 앞뒤 공백을 뺀 글, imageUrl, file을 넘긴다', () => {
    const { onSubmit } = renderForm();
    fireEvent.change(text(), { target: { value: '  좋았어요  ' } });
    fireEvent.change(screen.getByLabelText(/사진 한 장/), { target: { files: [photo] } });
    fireEvent.click(submit());
    expect(onSubmit).toHaveBeenCalledWith({ description: '좋았어요', imageUrl: '', file: photo });
  });

  test('고치기는 처음 글과 사진으로 채워지고, 사진을 그대로 두면 file은 null이고 imageUrl은 처음 주소다', () => {
    const kept = 'https://mock-uploads.local/files/feed/1';
    const { onSubmit } = renderForm({
      initial: { description: '처음 글', imageUrl: kept },
      submitLabel: '저장',
      layout: 'card',
    });
    expect(text()).toHaveValue('처음 글');
    expect(document.querySelector(`img[src="${kept}"]`)).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(onSubmit).toHaveBeenCalledWith({ description: '처음 글', imageUrl: kept, file: null });
  });

  test('고치기에서 사진을 빼면 imageUrl이 빈 문자열이다', () => {
    const { onSubmit } = renderForm({
      initial: { description: '처음 글', imageUrl: 'https://mock-uploads.local/files/feed/1' },
      submitLabel: '저장',
    });
    fireEvent.click(screen.getByRole('button', { name: '사진 빼기' }));
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(onSubmit).toHaveBeenCalledWith({ description: '처음 글', imageUrl: '', file: null });
  });

  test('busy면 제출 버튼이 보내는 중이고, 취소는 onCancel을 부른다', () => {
    const { onCancel } = renderForm({ busy: true, initial: { description: '글', imageUrl: '' } });
    expect(submit()).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(onCancel).toHaveBeenCalled();
  });
});
