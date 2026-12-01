import styled from 'styled-components';

import { color, fontSize, fontWeight, layout, media } from '@/styles/system';

export const Main = styled.main`
  max-width: ${layout.frameMax};
  margin: 0 auto;
  padding: 0 ${layout.gutter} 80px;
  color: ${color.text};
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${media.mobile} {
    padding: 0 ${layout.gutterMobile} 56px;
  }
`;

export const Heading = styled.h1`
  margin: 40px 0 0;
  font-size: ${fontSize.display};
  font-weight: ${fontWeight.black};
`;

export const Caption = styled.p`
  margin: 8px 0 0;
  color: ${color.textSub};
  font-size: ${fontSize.body3};
`;

export const SubTitle = styled.h3`
  margin: 28px 0 12px;
  color: ${color.textSub};
  font-size: ${fontSize.body3};
  font-weight: ${fontWeight.bold};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
`;

export const Swatches = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Swatch = styled.li`
  display: flex;
  gap: 12px;
  align-items: center;
`;

export const Chip = styled.span<{ $value: string }>`
  flex: none;
  width: 48px;
  height: 48px;
  border: 1px solid ${color.line};
  border-radius: 12px;
  background: ${({ $value }) => $value};
`;

export const SwatchText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: ${fontSize.caption};

  b {
    font-size: ${fontSize.body3};
  }

  span {
    color: ${color.textSub};
  }
`;

export const TypeSample = styled.div<{ $size: string }>`
  display: flex;
  gap: 16px;
  align-items: baseline;
  font-size: ${({ $size }) => $size};
  font-weight: ${fontWeight.bold};

  span {
    width: 120px;
    flex: none;
    color: ${color.textSub};
    font-size: ${fontSize.caption};
    font-weight: ${fontWeight.semibold};
  }
`;

export const SpaceBar = styled.span<{ $size: string }>`
  display: block;
  width: ${({ $size }) => $size};
  height: 16px;
  background: ${color.brand};
`;

export const RadiusBox = styled.span<{ $radius: string }>`
  display: grid;
  place-items: center;
  width: 88px;
  height: 64px;
  border-radius: ${({ $radius }) => $radius};
  background: ${color.surfaceSub};
  font-size: ${fontSize.micro};
`;
