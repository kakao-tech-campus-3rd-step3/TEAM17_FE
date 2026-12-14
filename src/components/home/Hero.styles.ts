import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';

import { color, fontSize, media } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 모양은 확정 시안 hero-a-v2. 보드(3) : 사이드 카드(1), 모바일은 보드 아래 사이드 카드가 가로 띠.
export const Wrap = styled.section`
  display: flex;
  gap: 16px;
  padding-top: 8px;

  ${media.mobile} {
    flex-direction: column;
    gap: 10px;
    padding-top: 4px;
  }
`;

export const Board = styled.div`
  flex: 3 1 0;
  min-width: 0;
  border-radius: 24px;
  background: ${color.brandSoft};
  overflow: hidden;
  container-type: inline-size;

  ${media.mobile} {
    flex: none;
  }
`;

// 보드 안의 크기는 모두 줄 높이 u 하나에서 나온다. u는 보드 폭(cqw)을 따라 46~92px이고,
// 간격은 칩 사이·글자 옆·줄 사이 모두 0.18u 하나다. cqw가 보드 기준이 되도록 보드 안에서 정한다.
export const BoardInner = styled.div`
  --u: clamp(46px, calc(7cqw + 18px), 92px);
  --g: calc(var(--u) * 0.18);
  padding: calc(var(--u) * 0.5) 0 calc(var(--u) * 0.6);
`;

export const Kicker = styled.p`
  margin: 0 0 calc(var(--g) * 2);
  text-align: center;
  font-size: max(13px, calc(var(--u) * 0.2));
  font-weight: 800;
  color: #b8642a;
`;

export const HiddenTitle = styled.h1`
  ${visuallyHidden}
`;

export const Lines = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--g);
`;

// 홀수 줄은 왼쪽(--d: -1), 짝수 줄은 오른쪽(--d: 1)으로 민다.
export const Line = styled.div`
  --d: -1;
  position: relative;
  height: var(--u);

  &:nth-child(even) {
    --d: 1;
  }
`;

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(calc(-50% + var(--d) * var(--u) * 2.2));
  }
`;

// 줄은 보드 가운데를 기준으로 놓이고 0.6u 비켜서, 보드 양 끝 밖으로 넘친 부분은 보드에서 잘린다.
// 처음 그릴 때 한 번, 줄마다 0.06초씩 늦게 옆에서 제자리로 미끄러져 들어온다.
export const Track = styled.div<{ $index: number }>`
  position: absolute;
  top: 0;
  left: 50%;
  display: flex;
  align-items: center;
  gap: var(--g);
  transform: translateX(calc(-50% + var(--d) * var(--u) * 0.6));
  animation: ${slideIn} 0.7s cubic-bezier(0.2, 0.7, 0.3, 1) both;
  animation-delay: calc(${({ $index }) => $index} * 0.06s);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// 칩은 정사각(u × u)과 알약(2u × u) 두 가지다.
export const Chip = styled.span<{ $shape: 'square' | 'pill'; $bg: string; $fg: string }>`
  flex: none;
  display: grid;
  place-items: center;
  width: ${({ $shape }) => ($shape === 'pill' ? 'calc(var(--u) * 2)' : 'var(--u)')};
  height: var(--u);
  border-radius: ${({ $shape }) => ($shape === 'pill' ? '999px' : 'calc(var(--u) * 0.26)')};
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};

  svg {
    width: 64%;
    height: auto;
  }
`;

export const Word = styled.span`
  flex: none;
  font-size: calc(var(--u) * 0.8);
  line-height: var(--u);
  font-weight: 900;
  letter-spacing: -0.04em;
  color: ${color.text};
  white-space: nowrap;
`;

export const Side = styled.div`
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 32px 28px;
  border-radius: 24px;
  background: ${color.brand};
  color: ${color.onFill};
  overflow: hidden;

  ${media.mobile} {
    flex: none;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 18px 18px 18px 20px;
  }
`;

export const SideText = styled.p`
  margin: 0;
  font-size: ${fontSize.title2};
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.02em;

  ${media.mobile} {
    font-size: ${fontSize.body1};
  }
`;

// 원과 캐릭터 위에 오도록 z-index를 준다.
export const SideLink = styled(Link)`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  height: 52px;
  margin-top: auto;
  padding: 0 24px;
  border-radius: 999px;
  background: ${color.surface};
  color: ${color.text};
  font-size: ${fontSize.body2};
  font-weight: 800;
  text-decoration: none;

  ${media.mobile} {
    height: 42px;
    margin-top: 0;
    padding: 0 16px;
    font-size: ${fontSize.body3};
  }
`;

// 원과 캐릭터를 담는 상자. 카드(Side)를 꼭 덮어서 이 상자의 폭이 곧 카드 폭이다.
// 아래 값은 카드 폭 358px(화면 1440px 이상)일 때의 값이고, 100cqw / 358을 곱해 카드가 좁아지면
// 같은 비율로 줄인다(브랜드 설계 6.3). 카드 밖으로 넘친 부분은 Side의 overflow가 자른다.
export const SideArt = styled.span`
  position: absolute;
  inset: 0;
  container-type: inline-size;
  pointer-events: none;

  ${media.mobile} {
    display: none;
  }
`;

// 주황 바탕에 주황 모자가 묻히지 않게 캐릭터 뒤에 까는 살구색 원.
export const SideCircle = styled.span`
  position: absolute;
  right: calc(100cqw * -36 / 358);
  bottom: calc(100cqw * -44 / 358);
  width: calc(100cqw * 250 / 358);
  height: calc(100cqw * 250 / 358);
  border-radius: 50%;
  background: ${color.brandSoft};
`;

export const SideCharacter = styled.img`
  position: absolute;
  right: calc(100cqw * 4 / 358);
  bottom: calc(100cqw * -2 / 358);
  width: calc(100cqw * 190 / 358);
  height: calc(100cqw * 190 / 358);
`;
