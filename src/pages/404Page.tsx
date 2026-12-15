import styled from 'styled-components';

import characterLost from '@/assets/character-lost.webp';
import { ButtonLink } from '@/components/common/Button';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { color, fontSize, fontWeight, media } from '@/styles/system';

// 없는 주소, 없거나 지운 팩, 없는 사용자가 모두 이 화면이다(브랜드 설계 6.2).
const ErrorPage = () => (
  <Wrap>
    <Character src={characterLost} alt="" width={160} height={160} />
    <Title>찾는 페이지가 없어요</Title>
    <Description>주소가 잘못됐거나 지워진 페이지예요.</Description>
    <Action>
      <ButtonLink to={ROUTE_PATHS.home} variant="primary" size="lg">
        홈으로 돌아가기
      </ButtonLink>
    </Action>
  </Wrap>
);

export default ErrorPage;

const Wrap = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 72px 16px 104px;
  text-align: center;

  ${media.mobile} {
    padding: 48px 16px 72px;
  }
`;

const Character = styled.img`
  width: 160px;
  height: 160px;

  ${media.mobile} {
    width: 128px;
    height: 128px;
  }
`;

const Title = styled.h1`
  margin: 20px 0 0;
  color: ${color.text};
  font-size: ${fontSize.title2};
  font-weight: ${fontWeight.extrabold};

  ${media.mobile} {
    margin-top: 16px;
    font-size: ${fontSize.title3};
  }
`;

const Description = styled.p`
  margin: 8px 0 0;
  color: ${color.textSub};
  font-size: ${fontSize.body2};

  ${media.mobile} {
    font-size: ${fontSize.body3};
  }
`;

const Action = styled.div`
  margin-top: 28px;

  ${media.mobile} {
    margin-top: 24px;
  }
`;
