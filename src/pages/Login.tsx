import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDemoLogin, useLogin } from '@/hooks/useAuth';
import { IS_MOCK } from '@/constants/env';

import { useAuth } from '@/hooks/useAuth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginValues } from '@/types/LoginZodSchema';

import {
  LoginContainer,
  Inputfield,
  Title,
  Label,
  Input,
  SubmitButton,
  ErrorMessage,
  Comment,
  CommentLink,
  Line,
  ToggleButton,
  InputWrapper,
} from '@/components/login/Login.styles';
import KakaoLoginButton from '@/components/login/KakaoLoginButton';

import EyeOn from '@/assets/icon-eye.svg';
import EyeOff from '@/assets/icon-eye-off.svg';

export default function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  // 로그인이 필요한 동작에서 왔으면(useRequireLogin의 state.from) 그 경로와 쿼리로 돌아간다.
  const from = location.state?.from;
  const returnPath = from ? `${from.pathname ?? '/'}${from.search ?? ''}` : '/';
  const { mutate: loginMutate, isPending, isError } = useLogin();
  const { mutate: demoMutate, isPending: isDemoPending, isError: isDemoError } = useDemoLogin();

  const onSubmit = (data: LoginValues) => {
    loginMutate(data, {
      onSuccess: (userData) => {
        login(userData);

        alert('로그인 성공!');
        navigate(returnPath, { replace: true });
      },
      onError: () => {
        alert('이메일/비밀번호를 확인해주세요.');
      },
    });
  };

  const onDemoLogin = () => {
    demoMutate(undefined, {
      onSuccess: (userData) => {
        login(userData);
        navigate(returnPath, { replace: true });
      },
    });
  };

  return (
    <>
      <LoginContainer onSubmit={handleSubmit(onSubmit)}>
        <Title>로그인</Title>
        <Inputfield>
          <Label>이메일</Label>
          <Input
            type="email"
            autoComplete="username"
            {...register('email')}
            placeholder="youremail@example.com"
          />
          {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}

          <Label>비밀번호</Label>
          <InputWrapper>
            <Input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password')}
              placeholder="비밀번호를 입력해주세요"
            />
            <ToggleButton type="button" onClick={() => setShowPassword((prev) => !prev)}>
              <img
                src={showPassword ? EyeOn : EyeOff}
                alt={showPassword ? '비밀번호 보기' : '비밀번호 숨기기'}
              />
            </ToggleButton>
          </InputWrapper>
          {errors.password && <ErrorMessage>{errors.password.message}</ErrorMessage>}

          {(isError || isDemoError) && <ErrorMessage>로그인 실패! 다시 시도해주세요.</ErrorMessage>}

          <SubmitButton type="submit" disabled={!isValid || isPending || isDemoPending}>
            {isPending ? '로그인 중...' : '로그인'}
          </SubmitButton>

          <Line />
        </Inputfield>
        <SubmitButton type="button" onClick={onDemoLogin} disabled={isPending || isDemoPending}>
          데모 계정으로 시작
        </SubmitButton>
        {/* 카카오 로그인은 실제 서버가 있어야 한다 */}
        {!IS_MOCK && <KakaoLoginButton returnPath={returnPath} />}

        <Comment>
          아직 계정이 없으신가요? <CommentLink to="/signup">회원가입</CommentLink>
        </Comment>
      </LoginContainer>
    </>
  );
}
