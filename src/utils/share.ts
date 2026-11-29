export type ShareResult = 'shared' | 'copied' | 'failed';

// 기기 공유 창을 쓰고, 없으면 주소를 복사한다.
export async function sharePage({
  url,
  title,
}: {
  url: string;
  title: string;
}): Promise<ShareResult> {
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return 'shared';
    }
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
