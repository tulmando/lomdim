# Hebrew notes

- `<html lang="he" dir="rtl">`. Font: Baloo 2 has no Hebrew glyphs; use the bundled Fredoka.
- **Address the child in plural imperative** (לחצו, בחרו, השוו, נחשו). It is gender-neutral and
  natural in Hebrew instructions. Avoid ת/י slashes.
- **Buttons:** short verbs or nouns: "בדיקה", "שוב", "עזרה", "חזרה", "בואו נגלה".
- **Gender agreement** for nouns: מכונה, דבורה, צורה are feminine; חדר, קיר, ריבוע, משושה masculine.
  Composed strings must agree with every possible inserted noun; if they cannot, rephrase
  without a verb (e.g. "אחרי ${q}, הכי הרבה פעמים: ${a}.").
- **Word help aliases:** Hebrew attaches prefixes (ה, ו, ב, ל, מ, כ, ש and combinations such as וה, לה,
  מה, בה, של). Generate aliases from a prefix list for singular and plural forms:
  ```js
  const P=['','ה','ו','ב','ל','מ','כ','ש','וה','לה','מה','בה'];const F=l=>l.flatMap(w=>P.map(p=>p+w));
  ['hexagon',F(['משושה','משושים']),'צורה שטוחה שיש לה שש צלעות ישרות.']
  ```
- **Geresh:** use ׳ (U+05F3) in names like ג׳מיני, ג׳ירפה; aliases may also include the ASCII `'` form.
- **Directions:** "שמאל/ימין" refer to the picture, which is not mirrored, so keep the original side.
  Navigational "next" arrows point left in RTL.
- **Numbers and Latin names** (GPT, 3D) inside Hebrew text are fine; check punctuation lands on the
  correct side at line ends.
- No nikud by default; mention in the parent page that an adult can help with reading.
