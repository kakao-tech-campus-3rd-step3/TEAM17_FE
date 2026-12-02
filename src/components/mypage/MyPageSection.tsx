import { useNavigate } from 'react-router-dom';
import {
  SectionWrapper,
  Header,
  Grid,
  PreviewImage,
} from '@/components/mypage/MyPageSection.styles';
import { useMyPage } from '@/hooks/useMyPageContext';
import { MY_PAGE_PREVIEW_LIMIT } from '@/constants/myPage';
import type { FeedItem, PackItem, BookmarkedFeedItem } from '@/types/User';

type Props = {
  title: string;
  items: FeedItem[] | PackItem[] | BookmarkedFeedItem[];
  type: 'feed' | 'pack';
};

const MyPageSection = ({ title, items, type }: Props) => {
  const navigate = useNavigate();
  const { activeTab, setActiveTab } = useMyPage();

  if (!items?.length) return null;

  const handleViewAll = () => {
    if (type === 'feed') setActiveTab('feeds');
    else if (type === 'pack') setActiveTab('packs');
  };

  const visibleItems = activeTab === 'all' ? items.slice(0, MY_PAGE_PREVIEW_LIMIT) : items;

  return (
    <SectionWrapper>
      <Header>
        <h3>{title}</h3>
        {activeTab === 'all' && <button onClick={handleViewAll}>전체보기</button>}
      </Header>

      <Grid>
        {visibleItems.map((item, index) => {
          const imageUrl =
            type === 'feed'
              ? 'imageUrl' in item
                ? item.imageUrl
                : (item as PackItem).mainImageUrl
              : (item as PackItem).mainImageUrl;

          // 피드 상세 화면을 없앴고 피드 항목에는 팩 id가 없어서, 마이페이지를 다시 만들 때까지 피드는 누를 수 없다.
          const handleClick = () => {
            if (type === 'pack' && 'packId' in item) {
              navigate(`/starterpack/${item.packId}`);
            }
          };

          return <PreviewImage key={index} src={imageUrl} alt={title} onClick={handleClick} />;
        })}
      </Grid>
    </SectionWrapper>
  );
};

export default MyPageSection;
