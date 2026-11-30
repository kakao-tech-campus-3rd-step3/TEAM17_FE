// 주소의 팩 id. 0으로 시작하지 않는 양의 정수만 팩 id로 읽고, 아니면 null이다.
// Number()는 "01", "1e0", " 1"도 1로 읽지만, 같은 팩이 여러 주소를 갖지 않게 모두 없는 팩으로 본다.
// 너무 큰 수는 숫자로 바꾸면 다른 값이 되므로(9007199254740993 → …992) 정확히 나타낼 수 있는 수만 받는다.
export const parsePackId = (raw: string | undefined): number | null => {
  if (raw === undefined || !/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
};
