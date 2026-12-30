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
          className="h-11 cursor-pointer rounded-lg px-3 text-sm text-muted transition-colors hover:text-paper aria-pressed:text-paper aria-pressed:underline aria-pressed:decoration-lamp aria-pressed:decoration-2 aria-pressed:underline-offset-8"
        >
          {names[code]}
        </button>
      ))}
      </div>
    </form>
  );
}
