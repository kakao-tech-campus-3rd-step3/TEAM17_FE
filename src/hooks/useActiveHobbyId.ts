import { useMatch, useSearchParams } from 'react-router-dom';

import { ROUTE_PATHS } from '@/constants/routePaths';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import { parseListParams } from '@/utils/listParams';

// 목록이면 주소의 취미, 팩 상세면 그 팩의 취미. 상세 화면과 같은 쿼리 키라 요청이 늘지 않는다.
// useParams는 피드 상세의 id도 주므로 쓰지 않는다. 상세가 아니거나 id가 양의 정수가 아니면
// 0을 넘겨 쿼리를 끈다(상세 화면도 그런 id는 없는 팩으로 본다).
export const useActiveHobbyId = (): number | undefined => {
  const [searchParams] = useSearchParams();
  const isList = useMatch(ROUTE_PATHS.starterPacks) !== null;
  const detail = useMatch(`${ROUTE_PATHS.starterPacks}/:id`);
  const id = Number(detail?.params.id);
  const { starterPack } = useStarterPackById(Number.isInteger(id) && id > 0 ? id : 0);

  if (isList) return parseListParams(searchParams).hobby.id;
  return starterPack?.categoryId;
};
