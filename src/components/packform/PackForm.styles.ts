import styled from 'styled-components';

import { color, fontSize, fontWeight, layout, media, radius } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 모양은 시안 pack-form-v2(팩 작성 설계 6.1). 데스크톱은 왼쪽 입력과 오른쪽 320px 칸, 휴대폰은 한 칸.
export const Main = styled.main`
  max-width: ${layout.frameMax};
  margin: 0 auto;
  padding: 32px ${layout.gutter} 64px;
  color: ${color.text};
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${media.mobile} {
    padding: 20px ${layout.gutterMobile} 40px;
  }
`;

export const Title = styled.h1`
  margin: 0 0 28px;
  font-size: ${fontSize.display};
  font-weight: ${fontWeight.black};

  ${media.mobile} {
    font-size: ${fontSize.title2};
  }
`;

export const Grid = styled.form`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 40px;
  align-items: start;

  ${media.mobile} {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
`;

export const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const FieldLabel = styled.span`
  font-size: ${fontSize.body3};
  font-weight: ${fontWeight.bold};

  em {
    margin-left: 4px;
    color: ${color.textSub};
    font-style: normal;
    font-weight: ${fontWeight.semibold};
  }
`;

export const Pills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const ErrorText = styled.p`
  margin: 0;
  color: ${color.danger};
  font-size: ${fontSize.caption};
`;

// 구성품 표: 번호 · 이름 · 가격 · 링크 · ×
export const Items = styled.div`
  border-top: 2px solid ${color.text};
`;

// 데스크톱 줄은 고정 칸 388px에 이름 칸을 더한다. 오른쪽 320px 칸과 여백을 빼면 이름 칸은
// (화면 폭 - 828px)이라, 이름 칸이 160px은 남도록 1000px 이하는 휴대폰처럼 이름 아래에 가격·링크를 둔다.
const stackedRows = '@media (max-width: 1000px)';

const rowColumns = `
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 130px 170px 28px;
  gap: 8px;
`;

export const ItemHead = styled.div`
  ${rowColumns}
  padding: 10px 0 6px;
  color: ${color.textSub};
  font-size: 12px;
  font-weight: ${fontWeight.semibold};

  em {
    margin-left: 4px;
    color: ${color.textHint};
    font-style: normal;
  }

  ${stackedRows} {
    display: none;
  }
`;

export const ItemRow = styled.div`
  ${rowColumns}
  align-items: start;
  padding: 8px 0;
  border-bottom: 1px solid ${color.line};

  ${stackedRows} {
    grid-template-columns: 24px minmax(0, 1fr) 28px;
    grid-template-areas:
      'n name x'
      '. price .'
      '. link .';
  }
`;

export const RowNumber = styled.span`
  display: grid;
  place-items: center;
  height: 44px;
  color: ${color.textSub};
  font-weight: ${fontWeight.extrabold};

  ${stackedRows} {
    grid-area: n;
  }
`;

export const Cell = styled.div<{ $area: 'name' | 'price' | 'link' }>`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;

  ${stackedRows} {
    grid-area: ${({ $area }) => $area};
  }
`;

export const Input = styled.input`
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1.5px solid ${color.lineStrong};
  border-radius: ${radius.field};
  background: ${color.surface};
  color: ${color.text};
  font-size: ${fontSize.body1};

  &::placeholder {
    color: ${color.textHint};
  }

  &:focus {
    outline: none;
    border-color: ${color.text};
  }

  &[aria-invalid='true'] {
    border-color: ${color.danger};
  }

  &:disabled {
    background: ${color.surfaceSub};
  }
`;

export const PriceBox = styled.label`
  position: relative;
  display: block;

  input {
    padding-right: 28px;
    text-align: right;
  }

  span {
    position: absolute;
    top: 50%;
    right: 12px;
    transform: translateY(-50%);
    color: ${color.textSub};
    font-size: ${fontSize.body3};
    pointer-events: none;
  }
`;

export const LinkInput = styled(Input)`
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};

  &:focus {
    font-weight: normal;
  }
`;

export const RemoveRow = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: ${color.textSub};
  cursor: pointer;

  ${stackedRows} {
    grid-area: x;
  }
`;

export const AddRow = styled.div`
  margin-top: 14px;
`;

export const HiddenLabel = styled.span`
  ${visuallyHidden}
`;

// 해시태그 알약과 입력칸
export const Tags = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;

  &:empty {
    display: none;
  }

  li {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 32px;
    padding: 0 6px 0 12px;
    border-radius: ${radius.pill};
    background: ${color.surfaceSub};
    font-size: ${fontSize.caption};
    font-weight: ${fontWeight.semibold};
  }

  button {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: ${radius.circle};
    background: none;
    color: ${color.textSub};
    cursor: pointer;
  }
`;

// 오른쪽 칸: 대표 사진, 합계, 버튼. 데스크톱에서는 스크롤을 따라온다.
export const Side = styled.div`
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  // 휴대폰은 한 칸이다. 대표 사진은 맨 위, 합계와 버튼은 맨 아래(팩 작성 설계 6.1).
  ${media.mobile} {
    display: contents;
  }
`;

export const Photo = styled.div`
  position: relative;

  ${media.mobile} {
    order: -1;
  }

  aspect-ratio: 1;
  border-radius: ${radius.card};
  background: ${color.surfaceSub};
  overflow: hidden;

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  ${media.mobile} {
    aspect-ratio: auto;
    height: 160px;
    border-radius: 18px;
  }
`;

export const PhotoPick = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 100%;
  border: 1.5px dashed ${color.lineStrong};
  border-radius: inherit;
  color: ${color.textSub};
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};
  cursor: pointer;

  &:focus-within {
    outline: 2px solid ${color.text};
    outline-offset: 2px;
  }

  input {
    ${visuallyHidden}
  }
`;

export const PhotoIcon = styled.span`
  display: block;
  width: 96px;
  height: 96px;
  border-radius: 26%;
  overflow: hidden;

  ${media.mobile} {
    display: none;
  }
`;

export const RemovePhoto = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: ${radius.circle};
  background: ${color.text};
  color: ${color.onFill};
  cursor: pointer;
`;

export const Summary = styled.section`
  padding: 20px 22px;
  border-radius: ${radius.panel};
  background: ${color.surfaceSub};

  h2 {
    margin: 0;
    color: ${color.textSub};
    font-size: ${fontSize.body3};
    font-weight: ${fontWeight.semibold};
  }

  strong {
    display: block;
    margin-top: 4px;
    font-size: 28px;
    font-weight: ${fontWeight.black};
  }

  p {
    margin: 6px 0 0;
    color: ${color.textSub};
    font-size: ${fontSize.caption};
  }
`;

export const Actions = styled.div`
  display: flex;
  gap: 10px;

  > :last-child {
    flex: 1;
  }
`;
