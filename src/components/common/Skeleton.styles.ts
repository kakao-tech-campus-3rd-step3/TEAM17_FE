import styled, { keyframes } from 'styled-components';

import { color, media } from '@/styles/system';

const shimmer = keyframes`
  0% {
    background-position: -200px 0;
  }
  100% {
    background-position: calc(200px + 100%) 0;
  }
`;

export const SkeletonContainer = styled.div`
  position: relative;
  overflow: hidden;
  background-color: ${color.surfaceSub};
`;

export const SkeletonItem = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    ${color.surfaceSub} 0px,
    ${color.surfaceSubHover} 40px,
    ${color.surfaceSub} 80px
  );
  background-size: 200px 100%;
  animation: ${shimmer} 1.5s infinite;

  ${media.reducedMotion} {
    animation: none;
  }
`;

export default {
  SkeletonContainer,
  SkeletonItem,
};
