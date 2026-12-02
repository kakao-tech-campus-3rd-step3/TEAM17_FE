import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createStarterPack, deleteStarterPack, updateStarterPack } from '@/api/starterPackApi';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { toPackRequest } from '@/utils/packForm';
import { uploadPhoto } from '@/utils/uploadPhoto';

import type { StarterPack } from '@/types/StarterPack';
import type { PackFormValues } from '@/utils/packForm';

// 대표 사진: file이 있으면 올려서 그 주소, 없으면 imageUrl 그대로("" = 없음)
export type PhotoDraft = { imageUrl: string; file: File | null };

const mainImageOf = async ({ imageUrl, file }: PhotoDraft) =>
  file ? uploadPhoto(file, 'packs') : imageUrl;

// 팩 올리기·고치기·지우기. 성공하면 팩과 후기(팩 지움 표시, 후기의 취미)를 다시 받는다.
export function usePackActions() {
  const queryClient = useQueryClient();
  const refreshAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.all }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.feeds.lists }),
    ]);

  const create = useMutation<StarterPack, Error, { values: PackFormValues; photo: PhotoDraft }>({
    mutationFn: async ({ values, photo }) =>
      createStarterPack(toPackRequest(values, await mainImageOf(photo))),
    onSuccess: refreshAll,
  });

  const update = useMutation<
    StarterPack,
    Error,
    { id: number; values: PackFormValues; photo: PhotoDraft }
  >({
    mutationFn: async ({ id, values, photo }) =>
      updateStarterPack(id, toPackRequest(values, await mainImageOf(photo))),
    onSuccess: refreshAll,
  });

  // 지운 팩의 상세는 다시 받으면 404가 되도록 무효화한다(뒤로 가기로 돌아와도 캐시의 팩을 보이지 않게).
  const remove = useMutation<void, Error, { id: number }>({
    mutationFn: ({ id }) => deleteStarterPack(id),
    onSuccess: refreshAll,
  });

  return { create, update, remove };
}
