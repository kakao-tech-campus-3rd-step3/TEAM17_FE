import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';

import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import PackForm from '@/components/packform/PackForm';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { hasHistory } from '@/utils/history';
import { useAuth } from '@/hooks/useAuth';
import { usePackActions } from '@/hooks/usePackActions';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import ErrorPage from '@/pages/404Page';
import { fromPack } from '@/utils/packForm';
import { parsePackId } from '@/utils/packId';

import { Main } from '@/components/packform/PackForm.styles';

// 팩 고치기(팩 작성 설계 6.3). 로그아웃이면 로그인으로, 남의 팩이면 그 팩 상세로 보낸다.
// 없는 팩·지운 팩은 404 화면이다. 팩을 받은 뒤에만 폼을 그려서 빈 값이 초기값으로 굳지 않게 한다.
export default function PackEditPage() {
  const id = parsePackId(useParams().id);
  const { isLogin, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { starterPack: pack, loaded, error, notFound, refresh } = useStarterPackById(id ?? 0);
  const { update } = usePackActions();

  useEffect(() => {
    if (!loading && !isLogin)
      navigate(ROUTE_PATHS.login, { replace: true, state: { from: location } });
  }, [loading, isLogin, navigate, location]);

  if (id === null || notFound) return <ErrorPage />;
  if (!user) return null;
  if (!loaded || !pack) {
    return (
      <Main>
        {error ? (
          <ErrorUI type="unknown" message={error} onRetry={refresh} />
        ) : (
          <div aria-busy="true">
            <Skeleton height="480px" borderRadius="28px" />
          </div>
        )}
      </Main>
    );
  }
  if (pack.memberId !== user.userId) {
    return <Navigate to={ROUTE_PATHS.starterPackDetail(pack.id)} replace />;
  }

  const detail = ROUTE_PATHS.starterPackDetail(pack.id);

  return (
    <>
      <title>팩 고치기 | 장비빨</title>
      <PackForm
        key={pack.id}
        title="팩 고치기"
        submitLabel="저장"
        initial={fromPack(pack)}
        initialImageUrl={pack.mainImageUrl}
        busy={update.isPending}
        onCancel={() => (hasHistory() ? navigate(-1) : navigate(detail))}
        onSubmit={(values, photo) =>
          update.mutate(
            { id: pack.id, values, photo },
            { onSuccess: () => navigate(detail, { replace: true }) }
          )
        }
      />
    </>
  );
}
