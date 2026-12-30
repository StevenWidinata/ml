import { LANGS, text, type Lang } from "@/lib/i18n";
import { setLang } from "@/lib/i18n/actions";

const names: Record<Lang, string> = { en: "English", id: "Indonesia" };

/** A form, so a tap on a slow phone still counts before the scripts have loaded. */
export function LanguageSwitch({ lang }: { lang: Lang }) {
  return (
    <form action={setLang}>
      <div role="group" aria-label={text[lang].language} className="flex">
      {LANGS.map((code) => (
        <button
          key={code}
          name="lang"
          value={code}
          lang={code}
          aria-pressed={code === lang}
          className="h-12 cursor-pointer rounded-xl px-3 text-sm font-medium text-change transition-colors hover:bg-change-tint aria-pressed:font-semibold aria-pressed:underline aria-pressed:decoration-3 aria-pressed:underline-offset-6"
        >
          {names[code]}
        </button>
      ))}
      </div>
    </form>
  );
}
