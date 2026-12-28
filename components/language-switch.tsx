"use client";

import { useRouter } from "next/navigation";
import { LANGS, LANG_COOKIE, text, type Lang } from "@/lib/i18n";

const names: Record<Lang, string> = { en: "English", id: "Indonesia" };

function rememberLang(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitch({ lang }: { lang: Lang }) {
  const router = useRouter();
  function choose(next: Lang) {
    rememberLang(next);
    router.refresh();
  }
  return (
    <div role="group" aria-label={text[lang].language} className="flex">
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === lang}
          onClick={() => choose(code)}
          className="h-11 cursor-pointer rounded-lg px-3 text-sm text-muted transition-colors hover:text-paper aria-pressed:text-paper aria-pressed:underline aria-pressed:decoration-lamp aria-pressed:decoration-2 aria-pressed:underline-offset-8"
        >
          {names[code]}
        </button>
      ))}
    </div>
  );
}
