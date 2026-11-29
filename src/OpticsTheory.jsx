import { FOCAL_LENGTH } from './optics.mjs'

const conceptLabels = {
  axis: 'Optická osa',
  focus: 'Ohnisko F',
  'real-image': 'Skutečný obraz',
  'virtual-image': 'Zdánlivý obraz',
  'center-curvature': 'Střed křivosti S',
  vertex: 'Vrchol V',
  normal: 'Kolmice',
  'reflection-angle': 'Úhel odrazu',
  boundary: 'Rozhraní',
  'refraction-angle': 'Úhel lomu',
  'critical-angle': 'Mezní úhel',
  'total-reflection': 'Úplný odraz',
  'upper-mirror': 'Horní zrcadlo',
  'lower-mirror': 'Spodní zrcadlo',
  'outgoing-ray': 'Výstupní paprsek',
}

const lensAxis = ['axis', 'Optická osa prochází středem čočky a oběma ohnisky.']
const mirrorAxis = ['axis', 'Optická osa prochází vrcholem V, ohniskem F a středem křivosti S.']
const mirrorVertex = ['vertex', 'Vrchol V je bod, ve kterém optická osa protíná plochu zrcadla.']
const mirrorCenter = ['center-curvature', 'Střed křivosti S je střed koule, jejíž část tvoří zrcadlo, a leží od vrcholu dvakrát dál než F.']
const focalExample = ['V předním ohnisku F', FOCAL_LENGTH]

const lessons = {
  converging: {
    title: 'Jak funguje spojka',
    intro: 'Spojka stáčí paprsky rovnoběžné s osou do zadního ohniska.',
    concepts: [
      lensAxis,
      ['focus', 'Paprsek, který přichází rovnoběžně s osou, projde zadním F, zatímco paprsek vedený předním F vyjde ze spojky rovnoběžně s osou.'],
      ['real-image', 'Skutečný obraz vznikne tam, kde se paprsky za spojkou protnou, a můžeš ho zachytit na stínítku.'],
      ['virtual-image', 'Když je předmět blíž než F, zpětná prodloužení paprsků se protnou před spojkou a ukážou zdánlivý obraz.'],
    ],
    summary: 'Při průchodu ze vzduchu do skla a zase ven se světlo láme. Zakřivené plochy spojky stáčejí paprsky tak, že ty, které přicházejí rovnoběžně s optickou osou, míří po průchodu do ohniska F za čočkou.',
    rules: [
      ['Tři paprsky stačí ke konstrukci.', 'Paprsek rovnoběžný s osou projde zadním ohniskem. Paprsek procházející předním ohniskem vyjde rovnoběžně s osou. Paprsek středem tenké čočky pokračuje v nákresu rovně.'],
      ['Předmět dál od čočky než F.', 'Paprsky se za čočkou opravdu setkají. Vzniká převrácený skutečný obraz, který zachytíš na stínítku. Mezi F a 2F je zvětšený, ve 2F stejně velký a dál než 2F zmenšený. Čím víc se předmět z této strany blíží k F, tím dál za čočkou obraz vzniká.'],
      ['Předmět v předním ohnisku F.', 'Paprsky z jednoho bodu předmětu vycházejí ze spojky navzájem rovnoběžně. Nikde za čočkou se neprotnou, takže na stínítku v žádné konečné vzdálenosti nevznikne ostrý obraz. Říkáme, že obraz je v nekonečnu.'],
      ['Předmět mezi F a čočkou.', 'Paprsky se za čočkou rozbíhají. Až jejich zpětná prodloužení se protínají na stejné straně čočky jako předmět. Tam vidíš zdánlivý, vzpřímený a zvětšený obraz jako pod lupou.'],
      ['Těsně po obou stranách F.', 'Obraz je hodně zvětšený a velmi daleko od čočky. Proto se někdy nevejde do nákresu. Jeho druh a vzdálenost si přečti pod nákresem.'],
    ],
    experiment: `Posuň předmět ze vzdálenosti 30 cm přes přední F (${FOCAL_LENGTH} cm) až na 12 cm. U F zkus posuvníkem přidat nebo ubrat 1 cm. Sleduj, na které straně čočky je obraz a kdy vycházejí paprsky navzájem rovnoběžně.`,
    examples: [['Vzdálenost 30 cm', 30], focalExample, ['Vzdálenost 12 cm', 12]],
  },
  diverging: {
    title: 'Jak funguje rozptylka',
    intro: 'Za rozptylkou se rovnoběžné paprsky rozbíhají, jako by vycházely z ohniska před čočkou.',
    concepts: [
      lensAxis,
      ['focus', 'Paprsek rovnoběžný s osou se za rozptylkou odkloní, jako by vyšel z předního F, a paprsek mířící do zadního F vyjde rovnoběžně s osou.'],
      ['virtual-image', 'Zpětná prodloužení paprsků se protnou před rozptylkou mezi čočkou a F a ukážou zdánlivý obraz.'],
    ],
    summary: 'Zakřivené plochy rozptylky lámou rovnoběžný svazek od optické osy. Když paprsky za čočkou prodloužíš zpět, vypadají, jako by vycházely z ohniska F před čočkou. Tomu se říká zdánlivé ohnisko.',
    rules: [
      ['Jak vést paprsky.', 'Rovnoběžný paprsek se odchýlí tak, že jeho zpětné prodloužení míří do předního F. Paprsek mířící k zadnímu F vyjde rovnoběžně s osou. Paprsek středem tenké čočky pokračuje v nákresu rovně.'],
      ['Jak vzniká obraz.', 'Za čočkou se paprsky z jednoho bodu předmětu rozbíhají. Jejich zpětná prodloužení se protínají před čočkou mezi ní a F. Obraz je vždy vzpřímený, zmenšený a zdánlivý. Na stínítku ho nezachytíš.'],
      ['Co se stane při přejetí předního F.', 'Paprsky od předmětu se za rozptylkou dál rozbíhají, i když je předmět přímo v předním F. Při posunu předmětu k čočce se obraz plynule přibližuje k čočce a roste. Pořád je zdánlivý, vzpřímený a menší než předmět.'],
    ],
    experiment: `Posuň předmět ze vzdálenosti 30 cm přes přední F (${FOCAL_LENGTH} cm) až na 12 cm stejně jako u spojky. Sleduj, jak se vzdálenost obrazu mění plynule a stav pod nákresem zůstává „Zdánlivý obraz“.`,
    examples: [['Vzdálenost 60 cm', 60], ['Vzdálenost 30 cm', 30], focalExample, ['Vzdálenost 12 cm', 12]],
  },
  plane: {
    title: 'Jak funguje rovinné zrcadlo',
    intro: 'V rovinném zrcadle vidíš obraz stejně daleko za zrcadlem, jako je předmět před ním.',
    concepts: [
      ['normal', 'Kolmice svírá s plochou zrcadla v místě dopadu pravý úhel.'],
      ['reflection-angle', 'Úhel odrazu měříš mezi odraženým paprskem a kolmicí a je stejný jako úhel dopadu.'],
      ['virtual-image', 'Zdánlivý obraz najdeš za zrcadlem tam, kde se protnou zpětná prodloužení odražených paprsků.'],
    ],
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
    intro: 'Duté zrcadlo odráží paprsky rovnoběžné s optickou osou do ohniska před zrcadlem.',
    concepts: [
      mirrorAxis,
      ['focus', 'Paprsky rovnoběžné s osou se po odrazu od dutého zrcadla setkají v ohnisku F před zrcadlem.'],
      mirrorVertex,
      mirrorCenter,
      ['real-image', 'Skutečný obraz vznikne tam, kde se odražené paprsky před dutým zrcadlem protnou, a můžeš ho zachytit na stínítku.'],
      ['virtual-image', 'Když je předmět blíž než F, zpětná prodloužení odražených paprsků se protnou za dutým zrcadlem a ukážou zdánlivý obraz.'],
    ],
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
    intro: 'Paprsky se od vypuklého zrcadla odrážejí tak, jako by vycházely z ohniska za ním.',
    concepts: [
      mirrorAxis,
      ['focus', 'Zpětná prodloužení odražených paprsků, které přicházejí rovnoběžně s osou, míří do ohniska F za vypuklým zrcadlem.'],
      mirrorVertex,
      mirrorCenter,
      ['virtual-image', 'Zpětná prodloužení odražených paprsků se protnou za vypuklým zrcadlem mezi V a F a ukážou zdánlivý obraz.'],
    ],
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
    intro: 'Na rozhraní dvou různých prostředí se světlo může lámat nebo se odrazit zpět.',
    concepts: [
      ['boundary', 'Rozhraní odděluje prostředí, mezi kterými paprsek přechází.'],
      ['normal', 'Kolmice prochází místem dopadu a svírá s rozhraním pravý úhel.'],
      ['refraction-angle', 'Úhel lomu β měříš mezi kolmicí a paprskem, který prošel do druhého prostředí.'],
      ['critical-angle', 'Mezní úhel je takový úhel dopadu, při kterém lomený paprsek míří podél rozhraní.'],
      ['total-reflection', 'Při úplném odrazu se nad mezním úhlem vrací všechno světlo do prostředí, ze kterého přišlo.'],
    ],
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
    intro: 'Dvě zrcadla vedou světlo od lodi k oku v jiné výšce.',
    concepts: [
      ['upper-mirror', 'Horní zrcadlo odráží světlo z lodi svisle dolů.'],
      ['lower-mirror', 'Na sklonu spodního zrcadla záleží, jestli odražený paprsek dopadne do oka.'],
      ['outgoing-ray', 'Výstupní paprsek opouští spodní zrcadlo a při sklonu 45° míří vodorovně do oka.'],
    ],
    summary: 'Dvě rovinná zrcadla vedou světlo od lodi k oku v jiné výšce. Každé se řídí zákonem odrazu. Úhel dopadu je stejně velký jako úhel odrazu a oba se měří od kolmice k ploše zrcadla.',
    rules: [
      ['Dva odrazy po 90°.', 'V modelu dopadá vodorovný paprsek na horní zrcadlo skloněné o 45°. Odrazí se svisle dolů. Druhé rovnoběžné zrcadlo ho pošle opět vodorovně, tentokrát k oku.'],
      ['Proč je obraz vzpřímený.', 'V jednoduchém periskopu jsou obě zrcadla rovnoběžná. Dva odrazy zachovají orientaci obrazu i původní směr paprsku. Když se sklon zrcadel liší, výstupní paprsek se odchýlí a může minout oko.'],
    ],
    experiment: 'Porovnej nastavení 45° a 57°. Spodní zrcadlo se pootočí o 12° a výsledný paprsek o 24°. Při stejném dopadajícím paprsku se směr odrazu změní o dvojnásobek pootočení zrcadla.',
    examples: [['Spodní zrcadlo 45°', 45], ['Spodní zrcadlo 57°', 57]],
  },
}

export function getConceptDefinition(lessonKey, conceptKey) {
  const concept = lessons[lessonKey].concepts.find(([key]) => key === conceptKey)
  return concept && { label: conceptLabels[conceptKey], definition: concept[1] }
}

export default function OpticsTheory({ lessonKey, highlighted, concept, adjustment, onHighlight, onTry }) {
  const { title, intro, concepts, summary, rules, experiment, examples } = lessons[lessonKey]

  return (
    <article id="teorie-optiky" className="lab-theory" aria-labelledby="theory-title" tabIndex={-1}>
      <h2 id="theory-title">{title}</h2>
      <p className="theory-lead">{intro} <span>Vyber pojem i v nákresu.</span></p>
      <div className="theory-terms" role="group" aria-label="Pojmy k nákresu">
        {concepts.map(([key]) => (
          <button key={key} type="button" id={`theory-concept-${key}`} data-concept={key} aria-pressed={highlighted === key}
            aria-controls="nakres-optiky" onClick={() => onHighlight(key)}>{conceptLabels[key]}</button>
        ))}
      </div>
      <p className="theory-feedback" role="status">
        {concept && <><strong>{concept.label}.</strong> {concept.definition}{adjustment && <span>{adjustment}</span>}</>}
      </p>
      <div className="theory-navigation">
        <a className="theory-jump" href="#nakres-optiky" hidden={Boolean(concept)}>Přejít k nákresu <span aria-hidden="true">↓</span></a>
        <details className="theory-details" key={lessonKey}>
          <summary>Další výklad a pokusy</summary>
          <p className="theory-summary">{summary}</p>
          <div className="theory-columns">
            <ul className="theory-rules">
              {rules.map(([label, rule]) => <li key={label}><strong>{label}</strong> {rule}</li>)}
            </ul>
            <div className="theory-experiment">
              <h3>Ověř si to v simulaci</h3>
              <p>{experiment}</p>
              <div className="theory-actions">
                {examples.map(([label, example]) => (
                  <button type="button" key={label} onClick={() => onTry(example)}>{label} <span aria-hidden="true">↓</span></button>
                ))}
              </div>
            </div>
          </div>
        </details>
      </div>
    </article>
  )
}
