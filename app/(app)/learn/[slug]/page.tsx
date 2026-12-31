import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KnnExperiments } from "@/components/lesson/knn-experiments";
import { CopyCode, MarkDone, Quiz } from "@/components/lesson/parts";
import { Results } from "@/components/lesson/results";
import { SimpleLesson } from "@/components/lesson/simple-lesson";
import { Lab } from "@/components/sim/lab";
import { findLesson } from "@/content/lessons";
import { labs } from "@/content/lessons/labs";
import { simple } from "@/content/simple";
import usage from "@/content/winners/usage.json";
import { requireSession } from "@/lib/auth/require-session";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/i18n/server";

type Props = { params: Promise<{ slug: string }> };
const usageKey: Record<string, string> = { "linear-regression": "linear", "logistic-regression": "logistic", "decision-tree": "tree", "missing-values": "imputation", "class-imbalance": "smote", "adversarial-validation": "adversarial" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findLesson((await params).slug)?.name };
}

export default async function LessonPage({ params }: Props) {
  await requireSession();
  const lesson = findLesson((await params).slug);
  if (!lesson) notFound();
  const lang = await getLang();
  const t = text[lang];
  const used = (usage.methods as Record<string, { all: number; tabular: number }>)[usageKey[lesson.slug] ?? lesson.slug];
  const h2 = "text-3xl font-medium";
  const source = (key: string) => (
    <a href={lesson.sources[key].url} target="_blank" rel="noreferrer" className="link">
      {lesson.sources[key].title}
    </a>
  );
  const easy = simple[lesson.slug];
  const Title = easy ? "h2" : "h1";
  const simulator = <Lab slug={lesson.slug} lab={labs[lesson.slug]} lang={lang} />;
  const top = (
      <header className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <p className="text-lg font-semibold text-soft">{lesson.name}</p>
          <Title className={`mt-3 font-medium leading-[1.08] ${easy ? "text-3xl md:text-4xl" : "text-4xl md:text-6xl"}`}>{lesson.headline[lang]}</Title>
          {lesson.idea.map((p) => (
            <p key={p.en} className="mt-6 max-w-[62ch] text-lg leading-8 text-soft">{p[lang]}</p>
          ))}
        </div>
        <aside className="self-start rounded-2xl bg-card p-6">
          <h2 className="text-sm text-muted">{t.inCompetitions}</h2>
          <p className="mt-1 text-xl font-medium">{lesson.verdict.roles.map((r) => t.roles[r]).join(", ")}</p>
          <p className="mt-3 leading-7 text-soft">{lesson.verdict.text[lang]}</p>
          {used && <p className="mt-3 text-sm leading-6 text-muted">{t.named(used.all, usage.posts, used.tabular, usage.tabular)}</p>}
          <ul className="mt-5 space-y-4 text-sm leading-6 text-muted">
            {lesson.verdict.evidence.map((e) => (
              <li key={e.source}>
                {e.text[lang]} <span className="block text-soft">{source(e.source)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </header>
  );
  const rest = (
    <>
      <section className="grid gap-10 md:grid-cols-2 md:gap-16">
        {([["useWhen", lesson.useWhen], ["avoidWhen", lesson.avoidWhen]] as const).map(([key, list]) => (
          <div key={key}>
            <h2 className={h2}>{t[key]}</h2>
            <ul className="mt-5 list-disc space-y-3 pl-5 leading-7 text-soft marker:text-muted">
              {list.map((item) => <li key={item.en}>{item[lang]}</li>)}
            </ul>
          </div>
        ))}
      </section>

      {lesson.slug === "knn" ? <KnnExperiments lang={lang} /> : <Results lesson={lesson} lang={lang} />}

      <section>
        <h2 className={h2}>{t.settings}</h2>
        <table className="mt-6 w-full text-left leading-7">
          <thead className="text-sm text-muted max-md:sr-only">
            <tr><th className="py-2 pr-6 font-normal">{t.setting}</th><th className="pr-6 font-normal">{t.start}</th><th className="font-normal">{t.effect}</th></tr>
          </thead>
          <tbody>
            {lesson.settings.map((s) => (
              <tr key={s.name} className="border-t border-hair align-top max-md:block max-md:py-4">
                <th scope="row" className="py-3 pr-6 font-medium max-md:block max-md:py-0"><code className="font-mono text-[0.95em]">{s.name}</code></th>
                <td className="py-3 pr-6 font-semibold text-ink [overflow-wrap:anywhere] max-md:block max-md:py-0"><code className="font-mono text-[0.95em] md:whitespace-nowrap">{s.start}</code></td>
                <td className="max-w-[56ch] py-3 text-soft max-md:block max-md:py-0">{s.effect[lang]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2 className={h2}>{t.mistakes}</h2>
        <dl className="mt-6">
          {lesson.mistakes.map((m) => (
            <div key={m.wrong.en} className="grid gap-2 border-t border-hair py-5 leading-7 md:grid-cols-2 md:gap-16">
              <dt className="font-medium">{m.wrong[lang]}</dt>
              <dd className="text-soft">{m.fix[lang]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className={h2}>{lesson.code.title[lang]}</h2>
          <CopyCode code={lesson.code.text} lang={lang} />
        </div>
        <pre tabIndex={0} aria-label={t.code} className="mt-4 overflow-x-auto rounded-2xl bg-well p-5 text-sm leading-6 text-soft md:p-6"><code translate="no">{lesson.code.text}</code></pre>
        <p className="mt-4 max-w-[70ch] leading-7 text-soft">{lesson.code.untested && <span className="text-ink">{t.untested} </span>}{lesson.code.result[lang]}</p>
      </section>

      <section>
        <h2 className={`${h2} mb-8`}>{t.quiz}</h2>
        <Quiz quiz={lesson.quiz} lang={lang} slug={lesson.slug} />
        {!easy && (
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <MarkDone slug={lesson.slug} lang={lang} />
          <Link href="/roadmap" className="btn-soft">{t.map.back}</Link>
        </div>
        )}
      </section>

      <footer className="border-t border-hair pt-6 text-sm leading-7 text-muted">
        <h2 className="text-soft">{t.sources}</h2>
        <ul>{Object.keys(lesson.sources).map((key) => <li key={key}>{source(key)}</li>)}</ul>
        <p className="mt-2">{t.checked} <time dateTime={lesson.checked}>{lesson.checked}</time></p>
      </footer>
    </>
  );
  if (easy) return <SimpleLesson lesson={lesson} easy={easy} lang={lang} simulator={simulator}><div className="space-y-20 md:space-y-28">{top}{rest}</div></SimpleLesson>;
  return (
    <article className="mx-auto max-w-6xl space-y-20 px-5 pb-28 pt-10 md:space-y-28 md:px-8 lg:pt-16">
      {top}
      {simulator}
      {rest}
    </article>
  );
}
