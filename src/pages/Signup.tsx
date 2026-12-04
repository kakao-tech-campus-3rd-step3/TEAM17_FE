import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';

import { ROUTE_PATHS } from '@/constants/routePaths';
import { signupSchema, type SignupValues } from '@/types/SignupZodSchema';
import { useSignup } from '@/hooks/useAuth';

import {
  SignupContainer,
  Title,
  Container,
  FormWrapper,
  FormGroup,
  Label,
  Input,
  NextButton,
  Comment,
  CommentLink,
  ErrorMessage,
} from '@/components/signup/SignupStep.styles';
import { ToggleButton, InputWrapper } from '@/components/login/Login.styles';

import EyeOn from '@/assets/icon-eye.svg';
import EyeOff from '@/assets/icon-eye-off.svg';

// 서버가 준 문구(이메일·닉네임 중복 등). 없으면 undefined.
const serverMessage = (error: unknown): string | undefined =>
  axios.isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;

// 가입 한 화면: 이메일, 비밀번호, 비밀번호 확인, 닉네임.
export default function Signup() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SignupValues>({
    mode: 'onChange',
    resolver: zodResolver(signupSchema),
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const { mutate: signupMutate, isPending, isError, error } = useSignup();

  const onSubmit = ({ email, password, nickname }: SignupValues) => {
    signupMutate(
      { email, password, nickname },
      {
        onSuccess: () => {
          alert('회원가입 성공! 로그인 페이지로 이동합니다.');
          navigate(ROUTE_PATHS.login);
        },
        onError: (failure) => {
          // 서버가 까닭을 알려 주면 폼 아래에 그 문구를 보인다.
          if (!serverMessage(failure)) alert('회원가입에 실패했습니다. 다시 시도해주세요.');
        },
      }
    );
  };

  return (
    <SignupContainer onSubmit={handleSubmit(onSubmit)}>
      <Title>회원가입</Title>
      <Container>
        <FormWrapper>
          {/* 접근성 경고 해결용 */}
          <input type="text" name="username" autoComplete="username" style={{ display: 'none' }} />
          <FormGroup>
            <Label>이메일</Label>
            <Input
              type="text"
              autoComplete="username"
              {...register('email', { required: true })}
              placeholder="이메일을 입력해주세요"
            />
            {errors.email && <ErrorMessage>{errors.email.message}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label>비밀번호</Label>
            <InputWrapper>
              <Input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                maxLength={72}
                {...register('password', { required: true })}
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
          </FormGroup>

          <FormGroup>
            <Label>비밀번호 확인</Label>
            <InputWrapper>
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('confirmPassword', { required: true })}
                placeholder="비밀번호를 한번 더 입력해주세요"
              />
              <ToggleButton type="button" onClick={() => setShowConfirmPassword((prev) => !prev)}>
                <img
                  src={showConfirmPassword ? EyeOn : EyeOff}
                  alt={showConfirmPassword ? '비밀번호 보기' : '비밀번호 숨기기'}
                />
              </ToggleButton>
            </InputWrapper>
            {errors.confirmPassword && (
              <ErrorMessage>{errors.confirmPassword.message}</ErrorMessage>
            )}
          </FormGroup>

          <FormGroup>
            <Label>닉네임</Label>
            <Input
              type="text"
              autoComplete="nickname"
              {...register('nickname', { required: true })}
              placeholder="닉네임을 입력해주세요"
            />
            {errors.nickname && <ErrorMessage>{errors.nickname.message}</ErrorMessage>}
          </FormGroup>

          {isError && (
            <ErrorMessage>
              {serverMessage(error) ?? '회원가입 요청 중 오류가 발생했습니다.'}
            </ErrorMessage>
          )}

          <NextButton type="submit" disabled={!isValid || isPending}>
            {isPending ? '회원가입 중...' : '회원가입'}
          </NextButton>
        </FormWrapper>
      </Container>
      <Comment>
        이미 계정이 있으신가요? <CommentLink to={ROUTE_PATHS.login}>로그인</CommentLink>
      </Comment>
    </SignupContainer>
  );
}
