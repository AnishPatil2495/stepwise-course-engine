# Writing guide

How to write lessons that teach. Read this before writing any lesson JSON.

## The shape of a lesson

A lesson is **one story about one small system**, told in 6–10 steps. The reader should feel a problem, see a technique fix it, then see where the technique breaks.

The default arc:

| # | kind | purpose |
|---|------|---------|
| 1 | `problem` | A concrete, relatable pain. Numbers on the tiles show it. |
| 2 | `concept` | The insight that makes a fix possible ("most reads are the same"). |
| 3–4 | `technique` | Introduce the new component(s), one idea per step. |
| 5 | `solution` | The fix working. Tiles turn green. |
| 6–7 | `problem` | "Case: …" — an edge case where the technique bites (staleness, failure, scale). |
| 7–8 | `technique` | How practitioners handle that case. |
| last | `recap` | 3–5 bullets, a `note` table with before/after, a `coming-up` callout. |

Vary it when the topic needs it, but always end with `recap` and always open with a `problem` or `concept`.

## One step = one idea

- **Title:** a short sentence or phrase, ≤ 48 chars. Problem-case steps start with `Case: `.
- **short:** 1–3 words for the stepper and the Next button ("Add cache", "Retries").
- **body:** 1–3 paragraphs, **≤ 80 words total**. Concrete nouns, real numbers, present tense. Write to a smart beginner; define a term the first time you use it.
- **callout:** at most one. `key-idea` = the principle to remember. `good-to-know` = a useful aside. `warning` = a trap. `coming-up` = only on the recap.
- **changes:** what differs from the previous step. `+` added, `-` removed/broken, `~` changed. Use arrows for numbers: `Total 230 → 52 ms`.
- **bullets:** mainly for recaps and comparisons; 3–5 items, each ≤ 12 words.

## Numbers

Use one consistent, plausible scenario per lesson and keep the arithmetic honest: if DNS is 20 ms, connect is 60 ms, server 55 ms and download 20 ms, the total tile says 155 ms. Round to friendly values. Metric tones: `bad` for the number that just got worse, `good` for the one the fix improved, `warn` for "watch this".

Metrics carry over between steps, so only set `metrics` on steps where a number changes. Use 2–5 tiles, the same labels throughout a lesson.

## Voice

- Show, then name: describe what happens, then give the term ("This pattern is called cache-aside").
- No filler ("In this step we will…"). No marketing adjectives.
- Prefer "the app server asks the database" over "a request is made to the persistence layer".
- Each lesson's `summary` is one sentence that promises an outcome.
- `learn` bullets (3–6) are what the reader can explain afterwards.

## Course structure

- 3–6 modules, each 2–6 lessons, ordered from foundations to whole systems.
- Every lesson must stand alone but may point forward ("see the Indexes lesson") in a `good-to-know` callout.
- Lesson ids and module ids are kebab-case; lesson file name = id.
- Write original explanations. Never copy text from another course or site.
