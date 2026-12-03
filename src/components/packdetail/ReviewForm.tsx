import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';

import type { FormEvent } from 'react';
import type { ReviewDraft } from '@/hooks/useReviews';

import {
  Actions,
  Fields,
  Form,
  Pick,
  Preview,
  RemovePhoto,
} from '@/components/packdetail/ReviewForm.styles';

const LIMIT = 500;

// 새 후기와 고치기가 같이 쓴다(후기 설계 6.1, 6.5). 사진은 고르기만 하고, 올리기는 제출할 때 훅이 한다.
// 글은 앞뒤 공백을 뺀 뒤 1자 이상 500자 이하일 때만 제출할 수 있다.
// 미리보기 사진은 글과 함께 있으므로 alt를 비운다.
export default function ReviewForm({
  initial,
  submitLabel,
  layout,
  busy,
  autoFocus = false,
  onSubmit,
  onCancel,
}: {
  initial?: { description: string; imageUrl: string };
  submitLabel: '등록' | '저장';
  layout: 'wide' | 'card';
  busy: boolean;
  // 열리자마자 글 칸에 초점을 둔다(새 후기). 초점이 가면 브라우저가 그 자리로 스크롤한다.
  // autoFocus 속성은 쓰지 않는다. 그건 Layout의 "맨 위로"(layout effect)보다 먼저 돌아서,
  // 화면이 바뀌는 그림에서 열리면 맨 위로 되돌아가 입력칸이 화면 밖에 남는다. effect는 그 뒤에 돈다.
  autoFocus?: boolean;
  onSubmit: (draft: ReviewDraft) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial?.description ?? '');
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (autoFocus) textRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const description = text.trim();
  const valid = description.length >= 1 && description.length <= LIMIT;
  const shown = preview ?? (imageUrl || null);

  const removePhoto = () => {
    setFile(null);
    setImageUrl('');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (valid && !busy) onSubmit({ description, imageUrl, file });
  };

  return (
    <Form $layout={layout} onSubmit={submit}>
      {shown ? (
        <Preview $layout={layout}>
          <img src={shown} alt="" />
          <RemovePhoto type="button" aria-label="사진 빼기" onClick={removePhoto}>
            <X size={16} aria-hidden="true" />
          </RemovePhoto>
        </Preview>
      ) : (
        <Pick $layout={layout}>
          ＋ 사진 한 장 (선택)
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </Pick>
      )}
      <Fields>
        <TextField
          multiline
          label="후기"
          hideLabel
          limit={LIMIT}
          ref={textRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Actions>
          <Button type="button" variant="outline" onClick={onCancel}>
            취소
          </Button>
          <Button type="submit" variant="solid" disabled={!valid} loading={busy}>
            {submitLabel}
          </Button>
        </Actions>
      </Fields>
    </Form>
  );
}
