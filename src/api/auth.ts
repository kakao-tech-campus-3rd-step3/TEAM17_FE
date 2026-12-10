import axiosInstance from './axiosInstance';
import type {
  LoginRequest,
  MemberProfile,
  ProfileUpdateRequest,
  RefreshResponse,
  SignupRequest,
  User,
} from '@/types/AuthTypes';

export const signup = async (data: SignupRequest): Promise<User> => {
  const res = await axiosInstance.post<User>('/api/auth/signup', data);
  return res.data;
};

export const login = async (data: LoginRequest): Promise<User> => {
  await axiosInstance.post('/api/auth/login', data);

  const res = await axiosInstance.get<User>('/api/auth/me');
  return res.data;
};

// 데모 계정으로 로그인한다. 본문 없이 쿠키만 오므로 회원은 me로 받는다.
export const demoLogin = async (): Promise<User> => {
  await axiosInstance.post('/api/auth/demo');

  const res = await axiosInstance.get<User>('/api/auth/me');
  return res.data;
};

export const withdraw = async (): Promise<void> => {
  await axiosInstance.delete('/api/auth/me');
};

export const logout = async (): Promise<void> => {
  await axiosInstance.post('/api/auth/logout');
};

export const refresh = async (): Promise<RefreshResponse> => {
  const res = await axiosInstance.post<RefreshResponse>('/api/auth/refresh');
  return res.data;
};

export const getUser = async (): Promise<User> => {
  const res = await axiosInstance.get<User>('/api/auth/me');
  return res.data;
};

// 내 닉네임·소개·사진을 고친다. 바뀐 내 정보를 돌려준다. 닉네임이 겹치면 409다.
export const updateProfile = async (data: ProfileUpdateRequest): Promise<User> => {
  const res = await axiosInstance.patch<User>('/api/auth/me', data);
  return res.data;
};

// 회원 한 명의 공개 정보. 로그인 없이 받는다. 없는 회원과 탈퇴한 회원은 404다.
export const getMember = async (userId: number): Promise<MemberProfile> => {
  const res = await axiosInstance.get<MemberProfile>(`/api/members/${userId}`);
  return res.data;
};
