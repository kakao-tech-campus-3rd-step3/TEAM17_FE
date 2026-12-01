import { Bookmark } from 'lucide-react';

import { Button, ButtonLink } from '@/components/common/Button';
import ErrorUI from '@/components/common/ErrorUI';
import { Section, SectionHead, SectionTitle } from '@/components/common/Section.styles';
import Skeleton from '@/components/common/Skeleton';
import { TextField } from '@/components/common/TextField';
import { SegmentedGroup, SegmentedOption, TogglePill } from '@/components/common/Toggle';
import { color, fontSize, radius, space } from '@/styles/system';

import {
  Caption,
  Chip,
  Grid,
  Heading,
  Main,
  RadiusBox,
  Row,
  SpaceBar,
  SubTitle,
  Swatch,
  Swatches,
  SwatchText,
  TypeSample,
} from '@/pages/dev/DesignShowcase.styles';

// 개발 서버에서만 열리는 쇼케이스(/dev/design). 배포본에는 들어가지 않는다.
// hover, 눌림, 포커스는 고정하지 않고 직접 올리고 눌러서 본다.

const COLOR_USE: Record<keyof typeof color, string> = {
  brand: '로고, 고른 것, 화면의 주된 행동 하나',
  brandHover: '주황 바탕의 hover',
  brandPressed: '주황 바탕의 눌림',
  text: '기본 글자, 검정 버튼',
  textSub: '보조 글자',
  textHint: '입력칸 안내 글자',
  onFill: '주황·검정 바탕 위 글자',
  surface: '화면 바탕, 카드',
  surfaceSub: '꺼진 알약, 토글 바탕, 사진 없는 자리',
  surfaceSubHover: '회색 바탕의 hover, 프로필 자리',
  line: '구분선',
  lineStrong: '입력칸 테두리',
  barSub: '가격 사다리의 다른 팩 막대',
  danger: '오류',
  brandSoft: '히어로 보드',
};

const VARIANTS = ['primary', 'solid', 'outline'] as const;
const SIZES = ['lg', 'md', 'sm'] as const;
const noop = () => {};

export default function DesignShowcase() {
  return (
    <Main>
      <Heading>디자인 시스템</Heading>
      <Caption>docs/renewal-design-4-design-system.md</Caption>

      <Section>
        <SectionHead>
          <SectionTitle>색</SectionTitle>
        </SectionHead>
        <Swatches>
          {(Object.keys(color) as (keyof typeof color)[]).map((name) => (
            <Swatch key={name} data-testid={`color-${name}`}>
              <Chip $value={color[name]} />
              <SwatchText>
                <b>{name}</b>
                <span>{color[name]}</span>
                <span>{COLOR_USE[name]}</span>
              </SwatchText>
            </Swatch>
          ))}
        </Swatches>
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>글자</SectionTitle>
        </SectionHead>
        {Object.entries(fontSize).map(([name, size]) => (
          <TypeSample key={name} $size={size}>
            <span>
              {name} {size}
            </span>
            장비빨 스타터팩 228,600원
          </TypeSample>
        ))}
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>간격과 모서리</SectionTitle>
        </SectionHead>
        <Grid>
          <div>
            {Object.values(space).map((size) => (
              <Row key={size}>
                <SpaceBar $size={size} />
                <Caption>{size}</Caption>
              </Row>
            ))}
          </div>
          <Row>
            {Object.entries(radius).map(([name, value]) => (
              <RadiusBox key={name} $radius={value}>
                {name}
              </RadiusBox>
            ))}
          </Row>
        </Grid>
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>버튼</SectionTitle>
        </SectionHead>
        {VARIANTS.map((variant) => (
          <div key={variant}>
            <SubTitle>{variant}</SubTitle>
            <Row>
              {SIZES.map((size) => (
                <Button key={size} type="button" variant={variant} size={size}>
                  {size}
                </Button>
              ))}
              <Button type="button" variant={variant} disabled>
                꺼짐
              </Button>
              <Button type="button" variant={variant} loading>
                보내는 중
              </Button>
            </Row>
          </div>
        ))}
        <SubTitle>text</SubTitle>
        <Row>
          <Button type="button" variant="text">
            답글
          </Button>
          <Button type="button" variant="text" disabled>
            꺼짐
          </Button>
        </Row>
        <SubTitle>눌려 있음, 링크</SubTitle>
        <Row>
          <Button type="button" variant="primary" size="lg" aria-pressed>
            <Bookmark size={20} />
            저장
          </Button>
          <Button type="button" variant="outline" size="lg" aria-pressed={false}>
            <Bookmark size={20} />
            저장
          </Button>
          <ButtonLink variant="outline" size="sm" to="/dev/design">
            링크 버튼
          </ButtonLink>
        </Row>
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>토글</SectionTitle>
        </SectionHead>
        <SubTitle>조건 알약</SubTitle>
        <Row>
          <TogglePill pressed={false}>꺼짐</TogglePill>
          <TogglePill pressed>켜짐</TogglePill>
          <TogglePill pressed={false} disabled>
            쓸 수 없음
          </TogglePill>
        </Row>
        <SubTitle>둘 중 하나 고르기</SubTitle>
        <SegmentedGroup aria-label="정렬 보기">
          <SegmentedOption pressed>낮은 순</SegmentedOption>
          <SegmentedOption pressed={false}>높은 순</SegmentedOption>
        </SegmentedGroup>
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>입력칸</SectionTitle>
        </SectionHead>
        <Grid>
          <TextField label="비어 있음" placeholder="안내 글자" />
          <TextField label="채워짐" value="솔로 캠핑 최소 구성" onChange={noop} />
          <TextField label="오류" value="" onChange={noop} error="오류 문구 자리" />
          <TextField label="쓸 수 없음" value="바꿀 수 없는 값" onChange={noop} disabled />
          <TextField label="글자 수" limit={50} value="솔로 캠핑" onChange={noop} />
          <TextField label="글자 수 초과" limit={5} value="솔로 캠핑 최소 구성" onChange={noop} />
          <TextField label="여러 줄" multiline limit={300} value="" onChange={noop} />
        </Grid>
      </Section>

      <Section>
        <SectionHead>
          <SectionTitle>화면 상태</SectionTitle>
        </SectionHead>
        <SubTitle>불러오는 중</SubTitle>
        <Skeleton height="120px" borderRadius={radius.card} />
        <SubTitle>오류</SubTitle>
        <ErrorUI type="unknown" onRetry={noop} onGoHome={noop} />
      </Section>
    </Main>
  );
}
