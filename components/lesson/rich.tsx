import { useId } from "react";
import { glossary, type Term } from "@/content/glossary";
import { text, type Lang, type Localized } from "@/lib/i18n";

function Word({ term, shown, lang }: { term: Term; shown?: string; lang: Lang }) {
  const id = useId();
  const { word, meaning } = glossary[term];
  return (
    <>
      <button type="button" popoverTarget={id} title={text[lang].simple.meaning} className="term">{shown ?? word[lang]}</button>
      <span id={id} popover="auto" className="meaning"><strong className="font-semibold">{word[lang]}</strong>: {meaning[lang]}</span>
    </>
  );
}

/** Text, in both languages or already in one, in which [[key]] and [[key|shown words]] become words you can tap. */
export function Rich({ children, lang }: { children: Localized | string; lang: Lang }) {
  return (typeof children === "string" ? children : children[lang]).split(/(\[\[.+?\]\])/).map((part, i) => {
    const found = /^\[\[(\w+)(?:\|(.+))?\]\]$/.exec(part);
    return found ? <Word key={i} term={found[1] as Term} shown={found[2]} lang={lang} /> : part;
  });
}
