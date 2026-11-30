# Optická laboratoř

Interaktivní výuková aplikace v češtině pro druhý stupeň ZŠ.

[Otevřít optickou laboratoř](https://lstehlik2809.github.io/opticka-laborator/)

1. **Zkoumej.** Měň polohu předmětu a sleduj vznik obrazu u spojky, rozptylky a rovinného, dutého či vypuklého zrcadla. Prozkoumej lom světla, úplný odraz a jednoduchý periskop.
2. **Procvičuj.** Předpovídej výsledky a sestrojuj paprsky. Po každé odpovědi se zobrazí vysvětlení.
3. **Počítej.** Zkus číselné úlohy s nápovědou a postupem řešení.

Diagramy čoček a kulových zrcadel vycházejí ze školního modelu paprsků blízko optické osy. Aplikace běží v prohlížeči bez účtu, analytiky a backendu.

**Offline verze:** [stáhnout opticka-laborator.html](https://lstehlik2809.github.io/opticka-laborator/opticka-laborator.html) (pravým tlačítkem → Uložit odkaz jako…). Je to celá aplikace v jednom souboru. Otevře se dvojklikem v prohlížeči a nepotřebuje internet.

## Spuštění na počítači

Je potřeba Node.js 22.12 nebo novější.

```sh
npm ci
npm run dev
```

`npm test` ověří výpočty a `npm run build` připraví výstup do složky `dist/`. `npm run build:single` sestaví offline verzi do jediného souboru `dist-single/index.html`. GitHub Actions spouští všechny tři příkazy a výstup nasazuje na GitHub Pages, offline verzi jako `opticka-laborator.html`.
