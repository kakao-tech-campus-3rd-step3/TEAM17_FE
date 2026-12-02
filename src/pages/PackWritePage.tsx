import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import PackForm from '@/components/packform/PackForm';
import { getHobbyBySlug } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { hasHistory } from '@/utils/history';
import { useAuth } from '@/hooks/useAuth';
import { usePackActions } from '@/hooks/usePackActions';
import { clearPackDraft, loadPackDraft, savePackDraft } from '@/utils/packDraft';
import { emptyPackForm } from '@/utils/packForm';

import type { PackFormValues } from '@/utils/packForm';

// 팩 올리기(팩 작성 설계 6.1, 6.2). 로그아웃이면 로그인으로 갔다가 쿼리까지 지켜 돌아온다.
// 초기값은 자동 보관본이 먼저이고, 보관본에 취미가 없을 때만 주소의 ?category=로 취미를 고른다.
// 올리면 보관본을 지우고 새 팩 상세로, 취소하면 보관본을 지우고 들어오기 전 화면으로(없으면 홈) 간다.
export default function PackWritePage() {
  const { isLogin, loading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !isLogin)
      navigate(ROUTE_PATHS.login, { replace: true, state: { from: location } });
  }, [loading, isLogin, navigate, location]);

  // 로그인 확인이 끝나 회원을 알게 된 뒤에 초기값을 정한다(회원별 보관본).
  return user ? <WriteForm key={user.userId} userId={user.userId} /> : null;
}

function WriteForm({ userId }: { userId: number }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { create } = usePackActions();

  const [initial] = useState<PackFormValues>(() => {
    const base = loadPackDraft(userId) ?? emptyPackForm();
    const hobby = getHobbyBySlug(searchParams.get('category'));
    return base.categoryId === null && hobby ? { ...base, categoryId: hobby.id } : base;
  });

  const keep = useCallback((values: PackFormValues) => savePackDraft(userId, values), [userId]);

  const leave = () => {
    clearPackDraft(userId);
    if (hasHistory()) navigate(-1);
    else navigate(ROUTE_PATHS.home);
  };

  return (
    <>
      <title>팩 올리기 | 장비빨</title>
      <PackForm
        title="팩 올리기"
        submitLabel="올리기"
        initial={initial}
        initialImageUrl=""
        busy={create.isPending}
        onChange={keep}
        onCancel={leave}
        onSubmit={(values, photo) => {
          // 화면에 남아 있으면(mutate의 콜백은 그때만 불린다) 보관본을 지우고 새 팩으로 간다.
          // 떠난 뒤에 올라가면 보낸 때의 보관본 그대로일 때만 지운다. 다시 와서 고친 보관본은 남긴다.
          // 실패하면 보관본을 그대로 둔다.
          const sent = JSON.stringify(loadPackDraft(userId));
          create
            .mutateAsync(
              { values, photo },
              {
                onSuccess: (pack) => {
                  clearPackDraft(userId);
                  navigate(ROUTE_PATHS.starterPackDetail(pack.id), { replace: true });
                },
              }
            )
            .then(
              () => {
                if (JSON.stringify(loadPackDraft(userId)) === sent) clearPackDraft(userId);
              },
              () => {}
            );
        }}
      />
    </>
  );
}
