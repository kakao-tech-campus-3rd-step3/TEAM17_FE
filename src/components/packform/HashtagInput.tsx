import { X } from 'lucide-react';
import { useState } from 'react';

import { PACK_LIMITS } from '@/utils/packForm';

import type { KeyboardEvent } from 'react';

import { Input, Tags } from '@/components/packform/PackForm.styles';

const TAG_PATTERN = /^[가-힣a-zA-Z0-9]+$/;
// 입력 중에는 한글 자모(조합 중 글자)도 받는다. 확정할 때 TAG_PATTERN으로 다시 본다.
const NOT_TAG_CHAR = /[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/g;
const SEPARATOR = /[\s,]+/;

// 입력칸에 남길 글자: 맞지 않는 글자를 빼고 15자까지.
const clean = (raw: string) => raw.replace(NOT_TAG_CHAR, '').slice(0, PACK_LIMITS.tagLength);

// 해시태그 입력(팩 작성 설계 6.1, 5.2). 띄어쓰기·쉼표·Enter, 또는 칸을 떠나면 확정해 알약으로 보인다.
// 띄어쓰기·쉼표는 입력된 글자에서 찾는다(한글 조합 중에 누른 키는 keydown으로 잡히지 않는다).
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

  // 여러 태그를 한 번에 더한다. 맞지 않거나 겹치거나 한도를 넘는 것은 빠진다.
  const add = (raws: string[]) => {
    const next = [...value];
    raws.forEach((raw) => {
      const tag = clean(raw);
      if (TAG_PATTERN.test(tag) && !next.includes(tag) && next.length < PACK_LIMITS.tags)
        next.push(tag);
    });
    if (next.length !== value.length) onChange(next);
  };

  const onType = (raw: string) => {
    if (!SEPARATOR.test(raw)) return setText(clean(raw));
    const parts = raw.split(SEPARATOR);
    add(parts.slice(0, -1));
    setText(clean(parts[parts.length - 1]));
  };

  const commitText = () => {
    if (!text) return;
    add([text]);
    setText('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      commitText();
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
        aria-label="해시태그 입력"
        value={text}
        disabled={full}
        onKeyDown={onKeyDown}
        onBlur={commitText}
        onChange={(event) => onType(event.target.value)}
      />
    </>
  );
}
