import styled from 'styled-components';

import { Chip } from '@/components/pack/HobbyVisual.styles';
import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 홈 섹션 틀(확정 시안 home-v5): 섹션 위 64px, 머리 아래 22px, 제목 30px/800. 세 섹션이 같이 쓴다.
export const Section = styled.section`
  margin-top: 64px;
`;

export const SectionHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
`;

// 모바일은 같은 칩 + 제목 머리인 hobby-list-v3 모바일 값(글자 24px, 칩 36px, 사이 10px)을 쓴다.
// 30px 그대로면 320px 폭에서 제목과 "전체보기"가 맞닿는다.
export const SectionTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${tokens.palette.ink};

  ${MOBILE} {
    gap: 10px;
    font-size: 24px;

    ${Chip} {
      width: 36px;
      height: 36px;
    }
  }
`;
