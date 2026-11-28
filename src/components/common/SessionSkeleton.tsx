import Skeleton from '@/components/common/Skeleton';

import { Wrapper } from '@/components/common/SessionSkeleton.styles';

export default function SessionSkeleton() {
  return (
    <Wrapper aria-busy="true">
      <Skeleton width="40%" height="2rem" />
      <Skeleton height="12rem" />
      <Skeleton height="1rem" />
      <Skeleton width="80%" height="1rem" />
    </Wrapper>
  );
}
