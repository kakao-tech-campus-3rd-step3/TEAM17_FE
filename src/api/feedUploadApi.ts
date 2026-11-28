import axiosInstance from '@/api/axiosInstance';
import type { FeedUploadData } from '@/types/FeedUpload';

export const uploadFeed = async (feedData: FeedUploadData) => {
  const { data } = await axiosInstance.post('/api/feeds', feedData);
  return data;
};
