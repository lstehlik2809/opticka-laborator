const lessons = {
  converging: {
    title: 'Jak funguje spojka',
    summary: 'Při průchodu ze vzduchu do skla a zase ven se světlo láme. Zakřivené plochy spojky stáčejí paprsky tak, že ty, které přicházejí rovnoběžně s optickou osou, míří po průchodu do ohniska F za čočkou.',
    rules: [
      ['Tři paprsky stačí ke konstrukci.', 'Paprsek rovnoběžný s osou projde zadním ohniskem. Paprsek procházející předním ohniskem vyjde rovnoběžně s osou. Paprsek středem tenké čočky pokračuje v nákresu rovně.'],
      ['Předmět dál než F.', 'Paprsky se za čočkou opravdu setkají. Vzniká převrácený skutečný obraz, který zachytíš na stínítku. Mezi F a 2F je zvětšený, ve 2F stejně velký a dál než 2F zmenšený.'],
      ['V ohnisku a ještě blíž.', 'Při vzdálenosti F vycházejí paprsky ze špičky předmětu rovnoběžně a ostrý obraz na stínítku nevznikne. Uvnitř ohniskové vzdálenosti se protínají až jejich zpětná prodloužení. Obraz je zdánlivý, vzpřímený a zvětšený jako pod lupou.'],
    ],
    experiment: 'Porovnej stejný předmět ve 30 cm a ve 12 cm. Sleduj, kdy se paprsky samy protnou a kdy k nalezení obrazu potřebuješ čárkovaná prodloužení. Cestou zkus přesně 20 cm, tedy vzdálenost ohniska.',
    examples: [['Vzdálenost 30 cm', 30], ['Vzdálenost 12 cm', 12]],
  },
  diverging: {
    title: 'Jak funguje rozptylka',
    summary: 'Zakřivené plochy rozptylky lámou rovnoběžný svazek od optické osy. Když paprsky za čočkou prodloužíš zpět, vypadají, jako by vycházely z ohniska F před čočkou. Tomu se říká zdánlivé ohnisko.',
    rules: [
      ['Jak vést paprsky.', 'Rovnoběžný paprsek se odchýlí tak, že jeho zpětné prodloužení míří do předního F. Paprsek mířící k zadnímu F vyjde rovnoběžně s osou. Paprsek středem tenké čočky pokračuje v nákresu rovně.'],
      ['Jak vzniká obraz.', 'Za čočkou se paprsky z jednoho bodu předmětu rozbíhají. Jejich zpětná prodloužení se protínají před čočkou mezi ní a F. Obraz je vždy vzpřímený, zmenšený a zdánlivý. Na stínítku ho nezachytíš.'],
    ],
    experiment: 'Posuň předmět ze 60 cm na 12 cm. Obraz se přiblíží k čočce a zvětší se, ale pořád zůstane menší než předmět.',
    examples: [['Vzdálenost 60 cm', 60], ['Vzdálenost 12 cm', 12]],
  },
  plane: {
    title: 'Jak funguje rovinné zrcadlo',
    summary: 'Světlo jde od předmětu k zrcadlu a po odrazu do oka. Protože oko přijímá paprsky přicházející od zrcadla, obraz se jeví tam, kde se jejich přímá prodloužení za zrcadlem setkají.',
    rules: [
      ['Zákon odrazu.', 'Úhel dopadu se rovná úhlu odrazu (α = α′). Oba úhly měříš od kolmice k zrcadlu v místě dopadu. V nákresu ji u paprsku mířícího do oka vidíš vodorovně.'],
      ['Zrcadlová souměrnost.', 'Obraz leží stejně daleko za zrcadlem, jako leží předmět před ním. Je vzpřímený a stejně velký. Za zrcadlem vedou jen čárkovaná prodloužení, takže obraz je zdánlivý.'],
    ],
    experiment: 'Nastav 25 cm a najdi obraz. Pak předmět posuň na 50 cm. Porovnej vzdálenosti na obou stranách zrcadla a zkontroluj, že velikost obrazu zůstala stejná.',
    examples: [['Vzdálenost 25 cm', 25], ['Vzdálenost 50 cm', 50]],
  },
  concave: {
    title: 'Jak funguje duté zrcadlo',
    summary: 'Duté zrcadlo je prohnuté dovnitř. Rovnoběžné paprsky blízko optické osy odráží do ohniska F před zrcadlem. Vrchol V je místo, kde osa protíná zrcadlo, a střed křivosti S je od V dvakrát dál než F.',
    rules: [
      ['Jak vést paprsky.', 'Paprsek rovnoběžný s osou se odrazí přes F. Paprsek přicházející přes F se odrazí rovnoběžně s osou. Ve vrcholu V je optická osa kolmicí k zrcadlu, takže od ní odměříš stejný úhel na obě strany.'],
      ['Předmět dál než F.', 'Odražené paprsky se setkají před zrcadlem. Obraz je skutečný a převrácený. Je-li předmět dál než S, obraz je zmenšený. V S je stejně velký a mezi S a F zvětšený.'],
      ['V ohnisku a ještě blíž.', 'Při vzdálenosti F se paprsky odrážejí rovnoběžně. Mezi F a V uvidíš za zrcadlem zdánlivý, vzpřímený a zvětšený obraz. Tak funguje zvětšovací zrcátko zblízka.'],
    ],
    experiment: 'Vyzkoušej 40 cm (bod S) a 12 cm (mezi F a V). Porovnej, na které straně zrcadla vznikne obraz, jestli je převrácený a zda by šel zachytit na stínítku.',
    examples: [['Předmět v bodě S', 40], ['Vzdálenost 12 cm', 12]],
  },
  convex: {
    title: 'Jak funguje vypuklé zrcadlo',
    summary: 'Vypuklé zrcadlo je vyboulené směrem k předmětu. Rovnoběžné paprsky po odrazu rozbíhá. V ohnisku F za zrcadlem se setkají až jejich zpětná prodloužení.',
    rules: [
      ['Jak vést paprsky.', 'Rovnoběžný paprsek se odrazí, jako by vycházel z F. Paprsek mířící k F se odrazí rovnoběžně s osou. Ve vrcholu V měříš stejné úhly dopadu a odrazu od optické osy.'],
      ['Jak vzniká obraz.', 'Zpětná prodloužení odražených paprsků se protínají za zrcadlem mezi V a F. Obraz je vždy zdánlivý, vzpřímený a zmenšený. Vypuklé silniční zrcadlo ti díky širšímu zornému poli ukáže větší část ulice.'],
    ],
    experiment: 'Porovnej předmět ve 12 cm a v 60 cm. Sleduj, jak se při vzdalování předmětu jeho obraz zmenšuje a blíží k F za zrcadlem.',
    examples: [['Vzdálenost 12 cm', 12], ['Vzdálenost 60 cm', 60]],
  },
  refraction: {
    title: 'Proč se světlo láme a kdy se úplně odrazí',
    summary: 'Světlo se v různých prostředích šíří různou rychlostí. Čím větší má prostředí index lomu n, tím pomaleji jím světlo prochází. Na rozhraní prostředí s různými indexy lomu se při šikmém dopadu změní směr paprsku, který prochází dál.',
    rules: [
      ['Lom ke kolmici a od kolmice.', 'Při přechodu do prostředí s větším n se paprsek stáčí ke kolmici. Při přechodu do prostředí s menším n se stáčí od ní, pokud rozhraním projde. Při kolmém dopadu se směr nemění.'],
      ['Snellův zákon.', 'Platí n₁ · sin α = n₂ · sin β. Úhel dopadu α a úhel lomu β měříš od kolmice k rozhraní. Indexy n₁ a n₂ říkají, odkud a kam paprsek míří.'],
      ['Mezní úhel a úplný odraz.', 'Jen při přechodu z většího n do menšího existuje mezní úhel. Při něm lomený paprsek míří podél rozhraní (β = 90°). Nad ním světlo druhým prostředím neprochází a celé se vrací odrazem zpět.'],
    ],
    experiment: 'Při stejném úhlu 30° porovnej oba směry mezi sklem a vzduchem. Pak při cestě ze skla do vzduchu stiskni v nastavení „Nastavit mezní úhel“. Když úhel zvýšíš nad přibližně 42°, uvidíš úplný odraz.',
    examples: [
      ['Vzduch → sklo při 30°', { from: 'air', to: 'glass', angle: 30 }],
      ['Sklo → vzduch při 30°', { from: 'glass', to: 'air', angle: 30 }],
    ],
  },
  periscope: {
    title: 'Jak funguje periskop',
    summary: 'Dvě rovinná zrcadla vedou světlo od lodi k oku v jiné výšce. Každé se řídí zákonem odrazu. Úhel dopadu je stejně velký jako úhel odrazu a oba se měří od kolmice k ploše zrcadla.',
    rules: [
      ['Dva odrazy po 90°.', 'V modelu dopadá vodorovný paprsek na horní zrcadlo skloněné o 45°. Odrazí se svisle dolů. Druhé rovnoběžné zrcadlo ho pošle opět vodorovně, tentokrát k oku.'],
      ['Proč je obraz vzpřímený.', 'V jednoduchém periskopu jsou obě zrcadla rovnoběžná. Dva odrazy zachovají orientaci obrazu i původní směr paprsku. Když se sklon zrcadel liší, výstupní paprsek se odchýlí a může minout oko.'],
    ],
    experiment: 'Porovnej nastavení 45° a 57°. Spodní zrcadlo se pootočí o 12° a výsledný paprsek o 24°. Při stejném dopadajícím paprsku se směr odrazu změní o dvojnásobek pootočení zrcadla.',
    examples: [['Spodní zrcadlo 45°', 45], ['Spodní zrcadlo 57°', 57]],
  },
}

export default function OpticsTheory({ lessonKey, onTry }) {
  const { title, summary, rules, experiment, examples } = lessons[lessonKey]

  return (
    <article id="teorie-optiky" className="lab-theory" aria-labelledby="theory-title" tabIndex={-1}>
      <h2 id="theory-title">{title}</h2>
      <p className="theory-lead">{summary}</p>
      <div className="theory-columns">
        <ul className="theory-rules">
          {rules.map(([label, rule]) => <li key={label}><strong>{label}</strong> {rule}</li>)}
        </ul>
        <div className="theory-experiment">
          <h3>Ověř si to v simulaci</h3>
          <p>{experiment}</p>
          <div className="theory-actions">
            {examples.map(([label, example]) => (
              <button type="button" key={label} onClick={() => onTry(example)}>{label} <span aria-hidden="true">↑</span></button>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
