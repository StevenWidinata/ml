# Why the site looks the way it does

**Who and where.** A student learning data science, on a phone or a laptop, often in the evening after class. They ask "what do I do next?" and "what happens if I change this?".

**One colour, one job**

| Token | Job | Never used for |
|---|---|---|
| `press` blue | Anything you can press: buttons, links, navigation | Plain text, charts |
| `change` orange | Anything that sets a value: sliders, menus, switches, options | Plain text, warnings, charts |
| `done` green, with a tick and a word | Finished, right | Decoration |
| `wrong` red, with a cross and a word | Wrong, failed | Emphasis |
| `group-a` plum and `group-b` teal | The two groups in charts, also told apart by shape, dash or lightness | Text, controls |
| `page` cream, `card` white, `tint` sand | Background, things that belong together, the row in use | |
| `ink`, `soft`, `muted` | Three levels of text | |

Important numbers are bold ink, not coloured, because colour means "press" or "change".

**Type.** Schibsted Grotesk only: an open sans serif with normal width. Body is 17 px, and every other size grows with it.

**Controls.** Buttons have a darker lower edge that sinks when pressed. Press areas are at least 48 px. Icons always come with a word.

**The map.** One area is open at a time, so a phone page stays short. A stop shows its kind with an icon, its name in words, and its state with a sign and a word. Nothing is locked: the next stop is the one after the stop you finished last.

**The easy lesson.** Story, See it, Try it, Check, Remember, then Go deeper, which stays closed until it is opened. The story comes before any term, the picture and its text say the same thing at the same moment, and there is one question on screen at a time. The numbers in a picture are calculated in `lib/sim/see.ts` and `lib/sim/see-*.ts`. Exceptions are sketches and examples: the two code numbers of the autoencoder story, and in the ResNet, ModernBERT and LLM pictures the values marked as a sketch or an example. New small simulators share one frame, `components/sim/mini-lab.tsx`: a lesson gives its controls and a function that returns the picture and the numbers. `tests/simple.test.ts` checks every lesson for its parts, its terms and its sentence length. Hard words are blue with a dotted line because they can be tapped. A wrong answer gets a hint and another try, never a lost point.

**Questions.** A question is a chance to learn, so a wrong answer gets a hint, and later the reason. Only the first try counts for the review. A right answer a few minutes after a miss does not count, because it proves little. "Predict the chart" shows the measured curve afterwards, with its data and metric. Marks on "find the mistake" carry words, since a tick on a wrong step would be unclear. A topic is judged only after five answers. The review stop appears only while questions wait, and it never replaces the next stop. The wait times (1, 3, 7, 21 days) are our choice, not a measured optimum. That testing yourself helps memory is from [Roediger and Karpicke, 2006](https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Roediger-Karpicke-2006.pdf).

**Hidden stops.** The riddle is always in text and every place in the picture has a name, so it can be solved without seeing the picture. A wrong place costs nothing. A hidden stop never counts for the path, and the map only shows how many were found. Each game teaches one idea that the lessons of its area use, and what it shows is said in words at the end. Made-up numbers are called made up, and a winner's trick links to the winner's own report.

**Words.** One thing has one name, in the story, the picture, the quiz and the word list. A word that is only an example stands in quotes: the word “not”.

**The first tap.** The first stop after signing in needs no knowledge at all. Charts and terms wait under a closed part. An average of names, such as grower 0, 1 and 2, is never shown.

**What do I do here?** Each section page has two or three steps that start with a verb. If a page needs more than three, it does too much.

**Scenery.** Each place shows something true about its topic: the validation bridge has five spans with one kept aside, the trees split in two at every branch, three rivers join at ensembling. It uses pale natural colours, never the strong blue, orange, green or red that have a job.

**Baku, the rhino.** Appears only beside a message: your next stop, a quiz result, a finished area. Never loops, never covers text.

**Where the rules come from**

- Weak "press me" cues cost 22% more time in a study of 71 people: [NN/g](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/).
- Show what is possible, and answer in the user's own terms: Amy Ko, [A Theory of Interfaces](https://faculty.washington.edu/ajko/books/user-interface-software-and-technology/theory).
- Big targets near the edge of the screen are faster to hit: Ko and Wobbrock, [Pointing](https://faculty.washington.edu/ajko/books/user-interface-software-and-technology/pointing).
- Icons need words: Alan Blackwell, [Visual Representation](https://ixdf.org/literature/book/the-encyclopedia-of-human-computer-interaction-2nd-ed/visual-representation) (sections 5.1 to 5.7 read).
- Same kind of thing, same colour, and compare by position and length: Stephen Few, [Data Visualization for Human Perception](https://ixdf.org/literature/book/the-encyclopedia-of-human-computer-interaction-2nd-ed/data-visualization-for-human-perception) (main article read).
- Text contrast 4.5:1, graphics 3:1, and never colour alone: WCAG 2.2.
