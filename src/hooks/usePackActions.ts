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

  // 다시 받기를 기다리지 않는다. 기다리면 그 팩이 먼저 404가 되어 부르는 화면(팩 상세)이 사라지고,
  // 그 화면의 성공 콜백(목록으로 이동)이 불리지 않는다.
  const remove = useMutation<void, Error, { id: number }>({
    mutationFn: ({ id }) => deleteStarterPack(id),
    onSuccess: () => {
      void refreshAll();
    },
  });

  return { create, update, remove };
}
