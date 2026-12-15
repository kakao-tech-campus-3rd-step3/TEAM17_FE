import characterBase from '@/assets/character-base.webp';
import { HobbyIcon } from '@/components/pack/HobbyVisual';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { color } from '@/styles/system';
import { tokens } from '@/styles/tokens';

import {
  Board,
  BoardInner,
  Chip,
  HiddenTitle,
  Kicker,
  Line,
  Lines,
  Side,
  SideArt,
  SideCharacter,
  SideCircle,
  SideLink,
  SideText,
  Track,
  Word,
  Wrap,
} from '@/components/home/Hero.styles';

// 칩 색 s1~s6: 바탕과 아이콘 색
const SWATCHES = {
  1: { bg: tokens.palette.orange, fg: color.onFill },
  2: { bg: tokens.palette.tangerine, fg: color.onFill },
  3: { bg: tokens.palette.apricot, fg: color.onFill },
  4: { bg: tokens.palette.peach, fg: tokens.palette.orange },
  5: { bg: tokens.palette.cobalt, fg: color.onFill },
  6: { bg: tokens.palette.ink, fg: tokens.palette.orange },
};

type ChipSpec = [
  shape: 'square' | 'pill',
  swatch: keyof typeof SWATCHES,
  icon?: 'tent' | 'shoe' | 'dumbbell' | 'wrench',
];

// 글자 양옆에 정사각 2개와 알약 2개씩 있어 좌우 너비가 같다. 아이콘은 글자 바로 옆 칩에만 있다.
const ROWS: { word: string; left: ChipSpec[]; right: ChipSpec[] }[] = [
  {
    word: '캠핑도',
    left: [
      ['pill', 4],
      ['square', 3],
      ['pill', 2],
      ['square', 1, 'tent'],
    ],
    right: [
      ['pill', 3],
      ['square', 4],
      ['pill', 5],
      ['square', 2],
    ],
  },
  {
    word: '러닝도',
    left: [
      ['square', 2],
      ['pill', 4],
      ['square', 3],
      ['pill', 3],
    ],
    right: [
      ['square', 5, 'shoe'],
      ['pill', 4],
      ['square', 1],
      ['pill', 2],
    ],
  },
  {
    word: '처음이라면',
    left: [
      ['pill', 5],
      ['square', 4],
      ['pill', 3],
      ['square', 2, 'dumbbell'],
    ],
    right: [
      ['pill', 4],
      ['square', 3],
      ['pill', 1],
      ['square', 4],
    ],
  },
  {
    word: '장비빨부터',
    left: [
      ['square', 3],
      ['pill', 2],
      ['square', 4],
      ['pill', 4],
    ],
    right: [
      ['square', 6, 'wrench'],
      ['pill', 3],
      ['square', 1],
      ['pill', 5],
    ],
  },
];

function renderChips(chips: ChipSpec[]) {
  return chips.map(([shape, swatch, icon], i) => (
    <Chip key={i} $shape={shape} $bg={SWATCHES[swatch].bg} $fg={SWATCHES[swatch].fg}>
      {icon && <HobbyIcon name={icon} />}
    </Chip>
  ));
}

// 네 줄의 글자는 h1이 대신 읽히므로 줄과 칩은 숨긴다. 보드 위 문구는 h1과 다른 말이라 숨기지 않는다.
export default function Hero() {
  return (
    <Wrap>
      <Board>
        <BoardInner>
          <Kicker>취미 스타터팩, 장비빨</Kicker>
          <HiddenTitle>캠핑도 러닝도 처음이라면 장비빨부터</HiddenTitle>
          <Lines aria-hidden="true">
            {ROWS.map(({ word, left, right }, i) => (
              <Line key={word}>
                <Track $index={i}>
                  {renderChips(left)}
                  <Word>{word}</Word>
                  {renderChips(right)}
                </Track>
              </Line>
            ))}
          </Lines>
        </BoardInner>
      </Board>
      <Side>
        <SideText>
          처음 시작하는 사람에게
          <br />내 장비를 알려 주세요
        </SideText>
        <SideLink to={ROUTE_PATHS.packNew}>팩 올리기</SideLink>
        <SideArt aria-hidden="true">
          <SideCircle />
          <SideCharacter src={characterBase} alt="" width={190} height={190} />
        </SideArt>
      </Side>
    </Wrap>
  );
}
