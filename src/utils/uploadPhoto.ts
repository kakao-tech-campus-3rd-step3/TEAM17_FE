import { getPresignedUrls, uploadToS3 } from '@/api/s3Api';
import { resizeImage } from '@/utils/image';

// 사진 한 장을 줄여서 올리고 그 주소를 돌려준다. 후기, 팩, 프로필이 같이 쓴다.
// 브라우저가 그리지 못하는 형식(데스크톱의 HEIC, SVG 등)은 줄이지 못하므로 원본을 그대로 올린다.
export async function uploadPhoto(
  file: File,
  dirName: 'feed' | 'packs' | 'profile'
): Promise<string> {
  const photo = await resizeImage(file).catch(() => file);
  const [{ presignedUrl, fileUrl }] = await getPresignedUrls(dirName, [photo]);
  await uploadToS3(presignedUrl, photo);
  return fileUrl;
}
