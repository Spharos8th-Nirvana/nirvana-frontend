import type { Metadata } from "next";
import LegalDocument from "@/shared/components/layout/LegalDocument";
import { SERVICE_TERMS_TEXT } from "@/shared/data/legal-documents";

export const metadata: Metadata = {
  title: "이용약관",
};

/** 서비스 이용약관 (회원가입 약관 동의와 같은 원문) */
export default function TermsPage() {
  return <LegalDocument title="서비스 이용약관" text={SERVICE_TERMS_TEXT} />;
}
