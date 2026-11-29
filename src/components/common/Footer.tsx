import { Brand, Contact, Wrap } from '@/components/common/Footer.styles';

export default function Footer() {
  return (
    <Wrap>
      <Brand>장비빨</Brand>
      <Contact
        href="https://github.com/kakao-tech-campus-3rd-step3/TEAM17_FE"
        target="_blank"
        rel="noopener noreferrer"
      >
        문의
      </Contact>
    </Wrap>
  );
}
