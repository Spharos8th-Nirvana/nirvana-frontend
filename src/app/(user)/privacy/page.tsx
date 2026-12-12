import type { Metadata } from "next";
import LegalDocument from "@/shared/components/layout/LegalDocument";
import { PRIVACY_POLICY_TEXT } from "@/shared/data/legal-documents";

export const metadata: Metadata = {
  title: "개인정보처리방침",
};

/** 개인정보처리방침 */
export default function PrivacyPage() {
  return <LegalDocument title="개인정보처리방침" text={PRIVACY_POLICY_TEXT} />;
}
