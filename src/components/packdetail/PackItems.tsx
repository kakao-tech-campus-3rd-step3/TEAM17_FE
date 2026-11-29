import { ArrowUpRight } from 'lucide-react';
import { useId } from 'react';

import { EXTERNAL_LINK_REL, toSafeExternalUrl } from '@/utils/externalLink';
import { formatPriceBasis } from '@/utils/packPrice';
import { getStoreName } from '@/utils/store';

import type { StarterPack } from '@/types/StarterPack';

import {
  Basis,
  Head,
  Item,
  ItemLink,
  ItemMain,
  ItemName,
  ItemPrice,
  List,
  Section,
  StoreTag,
  Title,
} from '@/components/packdetail/PackItems.styles';

// 링크가 toSafeExternalUrl을 통과하지 못한 품목은 구매처 태그도 ↗ 링크도 없다. getStoreName도 같은 검사를
// 거쳐 null을 주므로 둘은 늘 같이 나온다. 가격이 없는 품목은 가격 칸을 비워 둔다.
export default function PackItems({ pack }: { pack: StarterPack }) {
  const titleId = useId();
  const basis = formatPriceBasis(pack);

  return (
    <Section aria-labelledby={titleId}>
      <Head>
        <Title id={titleId}>구성품</Title>
        {basis && <Basis>{basis}</Basis>}
      </Head>
      <List role="list">
        {pack.items.map((item, index) => {
          const href = toSafeExternalUrl(item.linkUrl);
          const store = getStoreName(item.linkUrl);
          return (
            <Item key={index}>
              <ItemMain>
                <ItemName>{item.name}</ItemName>
                {store && <StoreTag>{store}</StoreTag>}
              </ItemMain>
              <ItemPrice>
                {item.price != null && `${item.price.toLocaleString('ko-KR')}원`}
              </ItemPrice>
              {href && (
                <ItemLink
                  href={href}
                  target="_blank"
                  rel={EXTERNAL_LINK_REL}
                  aria-label={`${item.name} ${store}에서 보기 (새 창)`}
                >
                  <ArrowUpRight size={16} />
                </ItemLink>
              )}
            </Item>
          );
        })}
      </List>
    </Section>
  );
}
