import React from 'react';
import styled from 'styled-components';

import { Button } from '@/components/common/Button';
import { color, fontSize, fontWeight } from '@/styles/system';

// 오류 화면(설계 문서 8.6): 색 상자 없이 제목, 문구, 버튼.
const Container = styled.div`
  padding: 40px 0 20px;
  text-align: center;
`;

const ErrorTitle = styled.h2`
  margin: 0 0 8px;
  color: ${color.text};
  font-size: ${fontSize.title3};
  font-weight: ${fontWeight.extrabold};
`;

const ErrorMessage = styled.p`
  margin: 0 0 20px;
  color: ${color.textSub};
  font-size: ${fontSize.body2};
`;

const ErrorActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
`;

interface ErrorUIProps {
  type: 'network' | 'auth' | 'server' | 'notFound' | 'unknown';
  message?: string;
  onRetry?: () => void;
  onGoHome?: () => void;
  onLogin?: () => void;
}

const ErrorUI: React.FC<ErrorUIProps> = ({ type, message, onRetry, onGoHome, onLogin }) => {
  const getErrorContent = () => {
    switch (type) {
      case 'network':
        return {
          title: '네트워크 연결 오류',
          defaultMessage: '인터넷 연결을 확인해주세요.',
        };
      case 'auth':
        return {
          title: '인증이 필요합니다',
          defaultMessage: '로그인이 필요한 서비스입니다.',
        };
      case 'server':
        return {
          title: '서버 오류',
          defaultMessage: '서버에 일시적인 문제가 발생했습니다.',
        };
      case 'notFound':
        return {
          title: '페이지를 찾을 수 없습니다',
          defaultMessage: '요청하신 페이지가 존재하지 않습니다.',
        };
      default:
        return {
          title: '오류가 발생했습니다',
          defaultMessage: '알 수 없는 오류가 발생했습니다.',
        };
    }
  };

  const { title, defaultMessage } = getErrorContent();

  return (
    <Container>
      <ErrorTitle>{title}</ErrorTitle>
      <ErrorMessage>{message || defaultMessage}</ErrorMessage>
      <ErrorActions>
        {onRetry && (
          <Button type="button" variant="solid" onClick={onRetry}>
            다시 시도
          </Button>
        )}
        {onLogin && type === 'auth' && (
          <Button type="button" variant="solid" onClick={onLogin}>
            로그인하기
          </Button>
        )}
        {onGoHome && (
          <Button type="button" variant="outline" onClick={onGoHome}>
            홈으로
          </Button>
        )}
      </ErrorActions>
    </Container>
  );
};

export default ErrorUI;
