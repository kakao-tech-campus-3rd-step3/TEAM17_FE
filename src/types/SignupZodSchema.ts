import { z } from 'zod';

// 닉네임 규칙. 가입과 프로필 고치기가 같이 쓴다.
export const NICKNAME_RULE = /^[가-힣a-zA-Z0-9]{2,20}$/;
export const NICKNAME_MESSAGE = '한글, 영문, 숫자 2~20자로 적어 주세요';

// 서버의 가입 규칙과 같다: 비밀번호 8~72자, 닉네임은 한글·영문·숫자 2~20자.
export const signupSchema = z
  .object({
    email: z.string().email('올바른 이메일 형식이 아닙니다.'),
    password: z
      .string()
      .min(8, '비밀번호는 최소 8자리 이상이어야 합니다.')
      .max(72, '비밀번호는 72자리까지 쓸 수 있습니다.'),
    confirmPassword: z.string(),
    nickname: z.string().regex(NICKNAME_RULE, NICKNAME_MESSAGE),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: '비밀번호가 일치하지 않습니다.',
  });

export type SignupValues = z.infer<typeof signupSchema>;
