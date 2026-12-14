import { useTranslations } from "next-intl";
import { SearchIcon } from "@/shared/components/ui/Icons";

type TempleSearchBoxProps = {
  keyword: string;
  onChange: (value: string) => void;
};

/** 사찰 찾기 검색칸 (글자를 칠 때마다 목록이 바로 걸러짐) */
export default function TempleSearchBox({ keyword, onChange }: TempleSearchBoxProps) {
  const t = useTranslations("Temples");

  return (
    <label className="flex w-full items-center gap-2 rounded-full border border-border bg-white px-4 py-3 transition-[border-color,box-shadow] duration-150 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15">
      <span className="sr-only">{t("searchLabel")}</span>
      <SearchIcon size={16} className="shrink-0 text-muted" />
      <input
        type="search"
        name="keyword"
        autoComplete="off"
        enterKeyHint="search"
        value={keyword}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("searchPlaceholder")}
        // 16px 미만이면 아이폰이 입력할 때 화면을 확대해서 모바일은 text-base
        className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted/70 sm:text-sm"
      />
    </label>
  );
}
