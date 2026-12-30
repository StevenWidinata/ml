/** One set, one stroke. Always shown beside a word, so they are hidden from screen readers. */
const paths = {
  map: "M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4Zm0 0v13m6-10v13",
  lessons: "M12 6.5C10 5 7 4.5 3.5 4.5V18c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5Zm0 0V20",
  practice: "M5 21V4m0 1c5-3 8 3 14 0v9c-6 3-9-3-14 0",
  lab: "M9 3h6m-5 0v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 14h9",
  playbook: "M8 5H6v16h12V5h-2M9 3h6v4H9V3Zm-.5 9 1.5 1.5 2.5-2.5M8.5 17h7",
  winners: "M7 4h10v5a5 5 0 0 1-10 0V4Zm0 1.5H4c0 3 1 4.5 3.5 5M17 5.5h3c0 3-1 4.5-3.5 5M12 14v4m-4 3h8m-6-3h4",
  more: "M5 7h14M5 12h14M5 17h14",
  words: "M4 18 8.5 6h1L14 18M5.6 14h6.8M20 11.5V18m0-3.2a2.9 2.9 0 1 1-5.8 0 2.9 2.9 0 0 1 5.8 0Z",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20 20",
  quiz: "M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3M12 18.2v.1",
  review: "M4.5 4.5V10H10M5 9.5a7.5 7.5 0 1 1-.4 4.5",
  checkpoint: "M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-2.5Zm-3.2 8.3 2.3 2.3 4.2-4.3",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 7.5V12l3 2",
  down: "m6 9.5 6 6 6-6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  cross: "m6.5 6.5 11 11m0-11-11 11",
};
export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={name === "check" || name === "cross" ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={paths[name]} />
    </svg>
  );
}
