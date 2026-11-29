import { useParams } from 'react-router-dom';

import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import PackItems from '@/components/packdetail/PackItems';
import PackTop from '@/components/packdetail/PackTop';
import { getHobbyById } from '@/constants/categories';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import ErrorPage from '@/pages/404Page';

import { Crumb, Main } from '@/pages/PackDetailPage.styles';

// id가 양의 정수가 아니면 없는 팩이다. 0을 넘겨 요청을 끄고 404 화면을 낸다(GNB도 같은 규칙이다).
// 다시 받기에 실패해도 받아 둔 팩은 남으므로, 보여 줄 팩이 없을 때만 오류 화면을 낸다.
export default function PackDetailPage() {
  const id = Number(useParams().id);
  const isPackId = Number.isInteger(id) && id > 0;
  const { starterPack: pack, loading, error, refresh } = useStarterPackById(isPackId ? id : 0);

  if (!isPackId) return <ErrorPage />;

  const hobbyName = pack && getHobbyById(pack.categoryId)?.name;

  return (
    <Main>
      {loading ? (
        <div aria-busy="true">
          <Skeleton height="360px" borderRadius="32px" />
        </div>
      ) : error && !pack ? (
        <ErrorUI type="unknown" message={error} onRetry={refresh} />
      ) : (
        pack && (
          <>
            <Crumb>
              {hobbyName && (
                <>
                  <span>{hobbyName}</span>
                  <span>/</span>
                </>
              )}
              <b>{pack.name}</b>
            </Crumb>
            <PackTop pack={pack} />
            <PackItems pack={pack} />
          </>
        )
      )}
    </Main>
  );
}
