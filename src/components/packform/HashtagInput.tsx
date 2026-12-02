import { X } from 'lucide-react';
import { useState } from 'react';

import { PACK_LIMITS } from '@/utils/packForm';

import type { KeyboardEvent } from 'react';

import { Input, Tags } from '@/components/packform/PackForm.styles';

const TAG_PATTERN = /^[가-힣a-zA-Z0-9]+$/;
// 입력 중에는 한글 자모(조합 중 글자)도 받는다. 확정할 때 TAG_PATTERN으로 다시 본다.
const NOT_TAG_CHAR = /[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/g;

// 해시태그 입력(팩 작성 설계 6.1, 5.2). 띄어쓰기·쉼표·Enter로 확정해 알약으로 보인다.
// 맞지 않는 글자는 들어가지 않고, 같은 태그는 다시 더하지 않고, 10개면 입력칸이 꺼진다. 그래서 오류 문구가 없다.
export default function HashtagInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState('');
  const full = value.length >= PACK_LIMITS.tags;

  const commit = (raw: string) => {
    const tag = raw.trim();
    if (TAG_PATTERN.test(tag) && !value.includes(tag) && !full) onChange([...value, tag]);
    if (TAG_PATTERN.test(tag)) setText('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === ',') {
      event.preventDefault();
      commit(text);
    }
  };

  return (
    <>
      <Tags aria-label="해시태그">
        {value.map((tag) => (
          <li key={tag}>
            #{tag}
            <button
              type="button"
              aria-label={`${tag} 빼기`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </li>
        ))}
      </Tags>
      <Input
        aria-label="해시태그"
        value={text}
        disabled={full}
        maxLength={PACK_LIMITS.tagLength}
        onKeyDown={onKeyDown}
        onChange={(event) => setText(event.target.value.replace(NOT_TAG_CHAR, ''))}
      />
    </>
  );
}
