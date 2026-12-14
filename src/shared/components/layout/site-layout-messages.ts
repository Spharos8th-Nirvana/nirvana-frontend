import type { SiteLanguage } from "@/shared/utils/site-language";

/**
 * 헤더·푸터·모바일 메뉴 글자 (한국어·영어를 나란히 관리).
 * 본문 화면과 백엔드에서 오는 내용(사찰 이름·설명 등)은 아직 한국어만 있습니다.
 */
export const SITE_LAYOUT_MESSAGES = {
  ko: {
    nav: {
      temples: "사찰",
      programs: "프로그램 예약",
      community: "커뮤니티",
      about: "ABOUT",
    },
    myPage: "마이페이지",
    login: "로그인",
    logout: "로그아웃",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
    language: "언어 선택",
    footer: {
      tagline: ["일상과 산사 사이,", "나를 위한 작은 여행."],
      explore: "탐색",
      support: "지원",
      company: "회사",
      temples: "사찰",
      programs: "프로그램",
      community: "커뮤니티",
      notices: "공지사항",
      faq: "자주 묻는 질문",
      terms: "이용약관",
      privacy: "개인정보처리방침",
      about: "너바나 소개",
    },
  },
  en: {
    nav: {
      temples: "Temples",
      programs: "Programs",
      community: "Community",
      about: "About",
    },
    myPage: "My Page",
    login: "Log in",
    logout: "Log out",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
    footer: {
      tagline: ["Between everyday life and a mountain temple,", "a small journey for yourself."],
      explore: "Explore",
      support: "Support",
      company: "Company",
      temples: "Temples",
      programs: "Programs",
      community: "Community",
      notices: "Notices",
      faq: "FAQ",
      terms: "Terms of Service",
      privacy: "Privacy Policy",
      about: "About NIRVANA",
    },
  },
} satisfies Record<SiteLanguage, unknown>;
