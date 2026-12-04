import { expect, test } from 'vitest';

import { signupSchema } from '@/types/SignupZodSchema';

const valid = {
  email: 'a@b.co',
  password: 'password1',
  confirmPassword: 'password1',
  nickname: '민수',
};

const errorOf = (input: Record<string, string>, field: string) => {
  const result = signupSchema.safeParse(input);
  return result.success
    ? undefined
    : result.error.issues.find((issue) => issue.path[0] === field)?.message;
};

test.each(['민수', 'minsu01', '장비빨러20'])('닉네임 %s 는 통과', (nickname) => {
  expect(signupSchema.safeParse({ ...valid, nickname }).success).toBe(true);
});

test.each(['a', '탈퇴한 회원', '가'.repeat(21), 'a_b'])('닉네임 %s 는 실패', (nickname) => {
  expect(errorOf({ ...valid, nickname }, 'nickname')).toBe(
    '한글, 영문, 숫자 2~20자로 적어 주세요'
  );
});

test('비밀번호 7자는 실패, 비밀번호 확인이 다르면 실패', () => {
  expect(
    errorOf({ ...valid, password: 'passwor', confirmPassword: 'passwor' }, 'password')
  ).toBeDefined();
  expect(errorOf({ ...valid, confirmPassword: 'password2' }, 'confirmPassword')).toBeDefined();
});

test('비밀번호는 72자까지다', () => {
  const long = 'a'.repeat(73);
  expect(errorOf({ ...valid, password: long, confirmPassword: long }, 'password')).toBeDefined();
  const ok = 'a'.repeat(72);
  expect(signupSchema.safeParse({ ...valid, password: ok, confirmPassword: ok }).success).toBe(
    true
  );
});
