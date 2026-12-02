// 목 업로드로 받은 사진. 목 DB(localStorage 키 하나)와 따로, 사진마다 자기 키에 둔다.
// 저장소가 차서 사진을 못 쓰면 그 사진만 메모리에 남고(새로고침하면 사라짐), 목 DB의 다른 변경에는 영향이 없다.
export const MOCK_UPLOAD_ORIGIN = 'https://mock-uploads.local';
const PREFIX = 'jangbibbal-mock-img:';

export type MockImage = { type: string; data: string };

const memory = new Map<string, MockImage>();

export const putImage = (key: string, image: MockImage): void => {
  memory.set(key, image);
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(image));
  } catch {
    // 저장소가 없거나 가득 차면 메모리에만 둔다.
  }
};

export const getImage = (key: string): MockImage | undefined => {
  const cached = memory.get(key);
  if (cached) return cached;
  try {
    const stored = localStorage.getItem(PREFIX + key);
    return stored ? (JSON.parse(stored) as MockImage) : undefined;
  } catch {
    return undefined;
  }
};

export const removeImage = (key: string): void => {
  memory.delete(key);
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // 저장소를 못 쓰면 메모리에서만 지운다.
  }
};

// 목 업로드 주소(…/files/<key>)면 key, 아니면 null
export const imageKeyOf = (url: string): string | null =>
  url.startsWith(`${MOCK_UPLOAD_ORIGIN}/files/`)
    ? url.slice(`${MOCK_UPLOAD_ORIGIN}/files/`.length)
    : null;

// 목 DB를 시드로 되돌릴 때 같이 비운다.
export const clearImages = (): void => {
  memory.clear();
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // 저장소를 못 쓰면 메모리만 비운다.
  }
};
