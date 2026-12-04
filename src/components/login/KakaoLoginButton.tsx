import styled from 'styled-components';
import kakaoLogo from '@/assets/kakao.svg';

import { kakaoAuthorizeUrl } from '@/utils/kakaoLogin';

// returnPath: 로그인 뒤 돌아갈 경로(쿼리 포함).
const KakaoLoginButton = ({ returnPath }: { returnPath: string }) => {
  const handleKakaoLogin = () => {
    const url = kakaoAuthorizeUrl(returnPath);
    if (!url) {
      console.error(
        'VITE_KAKAO_CLIENT_ID 또는 VITE_KAKAO_REDIRECT_URI가 .env 파일에 설정되지 않았습니다.'
      );
      alert('카카오 로그인 설정에 문제가 있습니다. 잠시 후 다시 시도해주세요.');
      return;
    }
    window.location.href = url;
  };

  return (
    <Button type="button" onClick={handleKakaoLogin}>
      <img src={kakaoLogo} alt="Kakao" />
      카카오로 로그인
    </Button>
  );
};

export default KakaoLoginButton;

const Button = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;

  margin-top: 1rem;
  gap: 0.5rem;
  width: 40%;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;

  font-size: 1rem;
  font-weight: 500;

  background-color: #fee500;
  color: #000;
  cursor: pointer;

  img {
    width: 20px;
    height: 20px;
  }

  &:hover {
    opacity: 0.9;
  }

  @media (max-width: 720px) {
    width: 100%;
  }
`;
