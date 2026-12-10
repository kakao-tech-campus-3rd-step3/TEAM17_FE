import { TogglePill } from '@/components/common/Toggle';

import { Tabs } from './Profile.styles';

type ProfileTabsProps<Key extends string> = {
  // 탭 묶음의 이름(화면 읽기용)
  label: string;
  // count가 null이면 아직 받지 못한 것이라 수를 붙이지 않는다
  tabs: { key: Key; label: string; count: number | null }[];
  current: Key;
  onSelect: (key: Key) => void;
};

// 프로필 줄 아래의 탭 줄. "이름 수" 알약이 나란히 놓인다.
export function ProfileTabs<Key extends string>({
  label,
  tabs,
  current,
  onSelect,
}: ProfileTabsProps<Key>) {
  return (
    <Tabs role="group" aria-label={label}>
      {tabs.map((tab) => (
        <TogglePill key={tab.key} pressed={current === tab.key} onClick={() => onSelect(tab.key)}>
          {/* flex 항목 끝의 공백은 지워지므로 span 하나로 묶어 이름과 수 사이 공백을 지킨다 */}
          <span>
            {tab.label}
            {tab.count !== null && (
              <>
                {' '}
                <b>{tab.count}</b>
              </>
            )}
          </span>
        </TogglePill>
      ))}
    </Tabs>
  );
}
