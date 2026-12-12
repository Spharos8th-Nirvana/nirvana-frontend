import Link from "next/link";

type ReviewNoticeProps = {
  title: string;
  description: string;
  link: { href: string; label: string };
};

/** 후기 작성·수정 화면을 열 수 없을 때 보이는 안내 (쓸 수 없는 예약, 로그인 필요, 불러오기 실패 등) */
export default function ReviewNotice({ title, description, link }: ReviewNoticeProps) {
  return (
    <section className="rounded-default border border-border bg-surface px-6 py-16 text-center">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="mt-2 text-sm text-muted">{description}</p>
      <Link
        href={link.href}
        className="mt-6 inline-block text-sm font-semibold text-primary underline hover:opacity-70"
      >
        {link.label}
      </Link>
    </section>
  );
}
