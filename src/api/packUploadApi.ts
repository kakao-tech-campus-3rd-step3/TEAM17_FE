import axiosInstance from '@/api/axiosInstance';
import type { UploadPackRequest, UploadPackResponse } from '@/types/PackUpload';

/**
 * 스타터팩 생성 API
 * @param packData UploadPackRequest
 * @returns UploadPackResponse
 */
export const uploadPack = async (packData: UploadPackRequest): Promise<UploadPackResponse> => {
  const { data } = await axiosInstance.post<UploadPackResponse>(
    '/api/starterPack/packs',
    packData
  );

  return data;
};
