import { preflightTagChinese, preflightTagEnglish } from "@/lib/rules/preflightRules";
import type { LanguageOption } from "@/types/deliverables";

interface PreflightTagProps {
  language: LanguageOption;
}

export function PreflightTag({ language }: PreflightTagProps) {
  const showChinese = language === "Chinese" || language === "Bilingual";
  const showEnglish = language === "English" || language === "Bilingual";

  return (
    <div className="mt-4 rounded-xl border border-surface-border bg-background/60 px-4 py-3 text-sm">
      <h4 className="font-semibold">Preflight</h4>
      {showChinese ? (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <strong>Signal</strong>: {preflightTagChinese[0]}
          </li>
          <li>
            <strong>Action</strong>: {preflightTagChinese[1]}
          </li>
          <li>
            <strong>Access</strong>: {preflightTagChinese[2]}
          </li>
        </ul>
      ) : null}
      {showEnglish ? (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <strong>Signal</strong>: {preflightTagEnglish[0]}
          </li>
          <li>
            <strong>Action</strong>: {preflightTagEnglish[1]}
          </li>
          <li>
            <strong>Access</strong>: {preflightTagEnglish[2]}
          </li>
        </ul>
      ) : null}
    </div>
  );
}
