# Optická laboratoř

Interaktivní výuková aplikace v češtině pro druhý stupeň ZŠ.

[Otevřít optickou laboratoř](https://lstehlik2809.github.io/opticka-laborator/)

1. **Zkoumej.** Měň polohu předmětu a sleduj vznik obrazu u spojky, rozptylky a rovinného, dutého či vypuklého zrcadla. Prozkoumej lom světla, úplný odraz a jednoduchý periskop.
2. **Procvičuj.** Předpovídej výsledky a sestrojuj paprsky. Po každé odpovědi se zobrazí vysvětlení.
3. **Počítej.** Zkus číselné úlohy s nápovědou a postupem řešení.

Diagramy čoček a kulových zrcadel vycházejí ze školního modelu paprsků blízko optické osy. Aplikace běží v prohlížeči bez účtu, analytiky a backendu.

## Spuštění na počítači

Je potřeba Node.js 22.12 nebo novější.

```sh
npm ci
npm run dev
```

`npm test` ověří výpočty a `npm run build` připraví výstup do složky `dist/`. GitHub Actions spouští oba příkazy a výstup nasazuje na GitHub Pages.
