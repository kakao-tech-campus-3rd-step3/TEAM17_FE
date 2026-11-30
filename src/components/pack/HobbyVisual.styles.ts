import styled from 'styled-components';

export const Chip = styled.span<{ $size: number }>`
  display: block;
  flex: none;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 26%;
  overflow: hidden;
`;

export const Fill = styled.span<{ $bg: string; $fg: string; $iconSize: string }>`
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};

  svg {
    width: ${({ $iconSize }) => $iconSize};
    height: auto;
  }
`;
