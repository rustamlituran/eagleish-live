import glossaryText from './glossary.txt?raw'
import lion from './stories/lion.txt?raw'
import rabbit from './stories/rabbit.txt?raw'
import bears from './stories/bears.txt?raw'
import oz from './stories/oz.txt?raw'
import alice from './stories/alice.txt?raw'
import tom from './stories/tom.txt?raw'
import holmes from './stories/holmes.txt?raw'
import magi from './stories/magi.txt?raw'
import heart from './stories/heart.txt?raw'
import tortoise from './stories/tortoise.txt?raw'
import red from './stories/red.txt?raw'
import treasure from './stories/treasure.txt?raw'
import prince from './stories/prince.txt?raw'
import frank from './stories/frank.txt?raw'
import dracula from './stories/dracula.txt?raw'
import shrew from './articles/shrew.txt?raw'
import baboon from './articles/baboon.txt?raw'
import saqqara from './articles/saqqara.txt?raw'
import artemis from './articles/artemis.txt?raw'
import brain from './articles/brain.txt?raw'
import { TOKEN, lemmaOf, normalise } from './lemma'

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const
export type Level = (typeof LEVELS)[number]

export interface Entry { word: string; az: string; example?: { en: string; az: string } }
/** `index` is the sentence's position in the whole story, across pages. */
export interface Sentence { en: string; az: string; index: number; page: number }
export type Paragraph = Sentence[]
export interface Question { q: string; options: string[]; correct: number }
export interface Story {
  id: string
  title: string
  titleAz: string
  author: string
  level: Level
  note: string
  pages: Paragraph[][]
  sentences: Sentence[]
  words: string[]
  quiz: Question[]
  writing: { prompt: string; use: string[]; sample: string }
  /** Set only on articles: when the news came out and where the facts are from. */
  news?: { date: string; source: string; url: string }
}

export const curly = (s: string) =>
  s
    .replace(/(^|[\s(—])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/'/g, '’')

// ---- glossary -------------------------------------------------------------

export const glossary = new Map<string, Entry>()
const forms = new Map<string, string>()

for (const line of glossaryText.trim().split('\n')) {
  const [left, ...rest] = line.split(' = ')
  const [az, en, exAz] = rest.join(' = ').split(' | ')
  const [, word, irregular] = left.match(/^([^,(]+?)(?:[ ,]+\(?([^)]*)\)?)?$/)!
  glossary.set(word, {
    word: word === 'i' ? 'I' : word,
    az: curly(az),
    example: en && exAz ? { en: curly(en), az: curly(exAz) } : undefined,
  })
  forms.set(word, word)
  for (const f of irregular?.split(/\s+/) ?? []) if (f && !glossary.has(f)) forms.set(f, word)
}
// A headword always wins over another word's irregular form ("thought", "worn").
for (const w of glossary.keys()) forms.set(w, w)

export const lookup = (printed: string) => lemmaOf(printed, forms)

export type Piece = { text: string; word?: string }
/** Splits a sentence into tappable words and the punctuation between them. */
export function pieces(sentence: string): Piece[] {
  const out: Piece[] = []
  let at = 0
  const plain = sentence.replace(/’/g, "'")
  for (const m of plain.matchAll(TOKEN)) {
    if (m.index > at) out.push({ text: sentence.slice(at, m.index) })
    at = m.index + m[0].length
    out.push({ text: sentence.slice(m.index, at), word: lookup(m[0]) })
  }
  if (at < sentence.length) out.push({ text: sentence.slice(at) })
  return out
}

/** Lower-case words with no punctuation, for comparing what a learner typed. */
export const bare = (s: string) => normalise(s).match(TOKEN) ?? []

// ---- stories --------------------------------------------------------------

type Meta = Omit<Story, 'pages' | 'sentences' | 'words'>

function build(text: string, meta: Meta): Story {
  const sentences: Sentence[] = []
  const pages = text.trim().split(/\n---\n/).map((page, p) =>
    page.trim().split(/\n\n+/).map((para) =>
      para.split('\n').map((line) => {
        const [en, az] = line.split(' | ')
        const s = { en: curly(en), az: curly(az), index: sentences.length, page: p }
        sentences.push(s)
        return s
      }),
    ),
  )
  const words = [...new Set(sentences.flatMap((s) => pieces(s.en).flatMap((x) => x.word ?? [])))]
  return { ...meta, pages, sentences, words }
}

export const stories: Story[] = [
  build(lion, {
    id: 'lion', title: 'The Lion and the Mouse', titleAz: 'Şir və siçan', author: 'Ezop', level: 'A1',
    note: 'Ezop təmsilinin sadə dildə yazılmış variantı',
    quiz: [
      { q: 'Why is the lion angry?', options: ['He is hungry.', 'The mouse runs over his nose.', 'It is a cold day.'], correct: 1 },
      { q: 'What do the men have?', options: ['A big net', 'A big dog', 'A little mouse'], correct: 0 },
      { q: 'How does the mouse help the lion?', options: ['She calls her friends.', 'She makes a loud noise.', 'She bites the net.'], correct: 2 },
    ],
    writing: {
      prompt: 'Şir haqqında 3 cümlə yaz: o necədir, harada yaşayır, nə edir?', use: ['lion', 'strong', 'forest'],
      sample: 'The lion is big and strong. He lives in the forest. He sleeps under a tree.',
    },
  }),
  build(bears, {
    id: 'bears', title: 'The Three Bears', titleAz: 'Üç ayı', author: 'İngilis nağılı', level: 'A1',
    note: 'Məşhur ingilis nağılı, sadə dildə',
    quiz: [
      { q: 'Why do the bears go for a walk?', options: ['The soup is too hot.', 'They are angry.', 'It is night.'], correct: 0 },
      { q: 'What does Goldilocks break?', options: ['The table', 'The window', 'The little chair'], correct: 2 },
      { q: 'Where does she sleep?', options: ['Under a tree', 'In the little bed', 'On the big chair'], correct: 1 },
    ],
    writing: { prompt: 'Öz otağını təsvir et: orada nə var? 3 cümlə yaz.', use: ['bed', 'table', 'there'], sample: 'There is a bed in my room. There is a small table near the window. My room is little, but I like it.' },
  }),
  build(tortoise, {
    id: 'tortoise', title: 'The Hare and the Tortoise', titleAz: 'Tısbağa və dovşan', author: 'Ezop', level: 'A1',
    note: 'Ezop təmsilinin sadə dildə yazılmış variantı',
    quiz: [
      { q: 'Who is very fast?', options: ['The hare', 'The tortoise', 'The fox'], correct: 0 },
      { q: 'Why does the hare lie down?', options: ['He is ill.', 'He thinks he has time to sleep.', 'He is angry.'], correct: 1 },
      { q: 'Who is at the finish first?', options: ['The fox', 'The hare', 'The tortoise'], correct: 2 },
    ],
    writing: {
      prompt: 'Tısbağa haqqında 3 cümlə yaz: o necədir, nə edir, nə etmir?', use: ['tortoise', 'slow', 'stop'],
      sample: 'The tortoise is slow. She walks to the finish. She does not stop.',
    },
  }),
  build(rabbit, {
    id: 'rabbit', title: 'The Tale of Peter Rabbit', titleAz: 'Piter Dovşanın hekayəsi', author: 'Beatris Potter', level: 'A1',
    note: 'Beatris Potterin 1902-ci il klassik nağılı, A1 üçün sadələşdirilib',
    quiz: [
      { q: 'What colour is Peter’s jacket?', options: ['Red', 'Blue', 'Green'], correct: 1 },
      { q: 'Where does Peter lose his shoe?', options: ['In the mud', 'Under the bed', 'In the shop'], correct: 0 },
      { q: 'What does his mother make for him at home?', options: ['Cold soup', 'A hot cup of tea', 'A cake'], correct: 1 },
    ],
    writing: {
      prompt: 'Piter haqqında 3 sadə cümlə yaz: harada yaşayır, nə yedi, evdə nə etdi?', use: ['rabbit', 'garden', 'bed'],
      sample: 'Peter is a little rabbit. He ran into the garden and ate a carrot. At home he slept in his warm bed.',
    },
  }),
  build(tom, {
    id: 'tom', title: 'Tom Sawyer and the Fence', titleAz: 'Tom Soyer və hasar', author: 'Mark Tven', level: 'A2',
    note: '“Tom Soyerin macəraları” romanından bir epizod, A2 üçün sadələşdirilib',
    quiz: [
      { q: 'Why did Tom have to paint the fence?', options: ['He was bad the day before.', 'He loved painting.', 'Ben asked him.'], correct: 0 },
      { q: 'What did Ben give Tom?', options: ['A kite', 'A key', 'His apple'], correct: 2 },
      { q: 'What did Tom learn?', options: ['Painting is easy.', 'People want things that are difficult to get.', 'Friends always laugh.'], correct: 1 },
    ],
    writing: {
      prompt: 'Tomun hiyləsini 3–4 cümlə ilə danış. Keçmiş zamandan istifadə et.', use: ['fence', 'paint', 'friend'],
      sample: 'Tom had to paint a long fence. He did not want to work. He told his friend that it was not work. Then all the boys wanted to paint.',
    },
  }),
  build(oz, {
    id: 'oz', title: 'The Wizard of Oz', titleAz: 'Oz sehrbazı', author: 'L. Frenk Baum', level: 'A2',
    note: 'Romanın A2 üçün qısaldılmış variantı',
    quiz: [
      { q: 'How did Dorothy get to Oz?', options: ['By train', 'A storm lifted the house.', 'She walked there.'], correct: 1 },
      { q: 'What did the Tin Man want?', options: ['A heart', 'A brain', 'A dog'], correct: 0 },
      { q: 'Who was the Wizard really?', options: ['A good witch', 'A lion', 'A little old man'], correct: 2 },
    ],
    writing: { prompt: 'Sehrbazdan nə istəyərdin və niyə? 3–4 cümlə yaz.', use: ['want', 'because', 'wizard'], sample: 'I want to ask the Wizard for more time. I want it because I am always busy. Then I can read books and see my friends.' },
  }),
  build(red, {
    id: 'red', title: 'Little Red Riding Hood', titleAz: 'Qırmızıpapaq', author: 'Qrimm qardaşları', level: 'A2',
    note: 'Məşhur nağılın sadə dildə, yumşaq sonluqlu variantı',
    quiz: [
      { q: 'Why did the girl go to her grandmother?', options: ['To pick flowers', 'To bring her bread and a cake', 'To see the wolf'], correct: 1 },
      { q: 'Where did the grandmother hide?', options: ['Under the bed', 'Behind the door', 'In the cupboard'], correct: 2 },
      { q: 'Why did the wolf jump through the window?', options: ['He saw the hunter.', 'He was hungry.', 'He was too hot.'], correct: 0 },
    ],
    writing: {
      prompt: 'Sən meşədə qurda rast gəlsən, nə edərsən? 3–4 cümlə yaz.', use: ['wolf', 'forest', 'because'],
      sample: 'I see a wolf in the forest. I do not talk to him because he is dangerous. I go home quickly.',
    },
  }),
  build(alice, {
    id: 'alice', title: 'Alice in Wonderland', titleAz: 'Alisa möcüzələr ölkəsində', author: 'Lüis Kerroll', level: 'B1',
    note: 'Romanın B1 üçün qısaldılmış variantı',
    quiz: [
      { q: 'Why did Alice follow the rabbit?', options: ['It had taken her book.', 'She had never seen a rabbit with a pocket.', 'Her sister told her to.'], correct: 1 },
      { q: 'What happened when she ate the cake?', options: ['She grew very tall.', 'She became tiny.', 'She fell asleep.'], correct: 0 },
      { q: 'Why is it always six o’clock for the Hatter?', options: ['His watch is broken.', 'He loves tea.', 'He argued with Time.'], correct: 2 },
    ],
    writing: { prompt: 'Gördüyün qəribə bir yuxunu danış. Keçmiş zamandan istifadə et.', use: ['dream', 'suddenly', 'strange'], sample: 'Last week I had a strange dream. I was walking in a garden full of clocks. Suddenly one of them started to speak. It told me I was late, and I woke up.' },
  }),
  build(holmes, {
    id: 'holmes', title: 'The Red-Headed League', titleAz: 'Qırmızısaçlılar İttifaqı', author: 'Artur Konan Doyl', level: 'B1',
    note: 'Şerlok Holms hekayəsinin B1 üçün qısaldılmış variantı',
    quiz: [
      { q: 'What was Mr Wilson’s only rule at the office?', options: ['He must not leave the building.', 'He must not talk.', 'He must bring his own paper.'], correct: 0 },
      { q: 'What did Holmes want to see at the shop?', options: ['Spaulding’s camera', 'Spaulding’s face', 'The knees of Spaulding’s trousers'], correct: 2 },
      { q: 'Why did the thieves invent the League?', options: ['To sell encyclopaedias', 'To keep Mr Wilson away from his shop', 'To find new assistants'], correct: 1 },
    ],
    writing: {
      prompt: 'Oğruların planını izah et: nə etmək istəyirdilər və Holms bunu necə başa düşdü?', use: ['tunnel', 'bank', 'because'],
      sample: 'The thieves wanted to steal gold from the bank. They were digging a tunnel from the cellar of the shop. Holmes understood the plan because Spaulding’s trousers were dirty at the knees.',
    },
  }),
  build(treasure, {
    id: 'treasure', title: 'Treasure Island', titleAz: 'Xəzinə adası', author: 'Robert Luis Stivenson', level: 'B1',
    note: 'Romanın əsas hadisələri, B1 üçün qısa şəkildə yenidən yazılıb',
    quiz: [
      { q: 'What did Jim find in the sailor’s chest?', options: ['A map', 'Gold coins', 'A parrot'], correct: 0 },
      { q: 'Where was Jim when he heard Silver’s plan?', options: ['In a cave', 'In a barrel', 'Behind a door'], correct: 1 },
      { q: 'Why was the hole in the ground empty?', options: ['The map was wrong.', 'Silver took the gold at night.', 'Ben Gunn had already moved the gold.'], correct: 2 },
    ],
    writing: {
      prompt: 'Üç il adada tək qalsan, özünlə nə götürərdin və niyə? 4–5 cümlə yaz.', use: ['island', 'alone', 'would'],
      sample: 'If I had to live alone on an island, I would take a good book. I would also take a map and a warm coat. I would miss my family most of all.',
    },
  }),
  build(magi, {
    id: 'magi', title: 'The Gift of the Magi', titleAz: 'Müdriklərin hədiyyəsi', author: 'O. Henri', level: 'B2',
    note: 'O. Henrinin hekayəsi, orijinala yaxın dildə qısaldılıb',
    quiz: [
      { q: 'How did Della get the money for the present?', options: ['She borrowed it.', 'She sold her hair.', 'She sold the watch.'], correct: 1 },
      { q: 'Why did Jim look at her so strangely?', options: ['He was angry about the money.', 'He did not recognise her.', 'He had bought combs for the hair she had cut.'], correct: 2 },
      { q: 'Why does the author call them the wisest?', options: ['They gave up what they valued most for each other.', 'They chose cheap presents.', 'They planned everything together.'], correct: 0 },
    ],
    writing: {
      prompt: 'Sənə görə onların hədiyyələri mənasız idi, yoxsa yox? Fikrini 4–5 cümlə ilə əsaslandır.', use: ['although', 'sacrifice', 'present'],
      sample: 'Although neither present could be used, I do not think they were useless. Each of them was ready to sacrifice something precious. That showed how deeply they loved each other. The real gift was the thought behind it.',
    },
  }),
  build(prince, {
    id: 'prince', title: 'The Happy Prince', titleAz: 'Xoşbəxt şahzadə', author: 'Oskar Uayld', level: 'B2',
    note: 'Uayldın nağılı, orijinala yaxın dildə qısaldılıb',
    quiz: [
      { q: 'Why does the Prince cry?', options: ['He is cold.', 'He sees how poor people live.', 'He wants to go to Egypt.'], correct: 1 },
      { q: 'Why does the swallow stay with him?', options: ['He cannot fly.', 'He is waiting for his friends.', 'The Prince is blind and he loves him.'], correct: 2 },
      { q: 'What do the angel’s two things have in common?', options: ['They looked worthless to people.', 'They were made of gold.', 'They came from Egypt.'], correct: 0 },
    ],
    writing: {
      prompt: 'Şahzadə və qaranquş düzgün etdi? Fikrini 4–5 cümlə ilə əsaslandır.', use: ['although', 'poor', 'precious'],
      sample: 'Although the Prince lost his beauty, I think he was right. The gold was more useful to the poor than to a statue. The swallow lost his life, but he chose to stay. Their kindness was the most precious thing in the city.',
    },
  }),
  build(frank, {
    id: 'frank', title: 'Frankenstein', titleAz: 'Frankenşteyn', author: 'Meri Şelli', level: 'B2',
    note: 'Romanın üç səhnəsi, B2 üçün qısa şəkildə yenidən yazılıb',
    quiz: [
      { q: 'How did Victor feel when he had finished his work?', options: ['Proud', 'Horrified', 'Bored'], correct: 1 },
      { q: 'How did the creature learn to speak?', options: ['Victor taught him.', 'He went to school.', 'He watched a family in secret.'], correct: 2 },
      { q: 'What does the creature say made him a monster?', options: ['Misery', 'His yellow eyes', 'The ice'], correct: 0 },
    ],
    writing: {
      prompt: 'Əsl canavar kimdir: Viktor, yoxsa məxluq? 4–5 cümlə ilə cavab ver.', use: ['creature', 'alone', 'if'],
      sample: 'In my opinion, Victor is responsible for everything. He gave life to the creature and then left him alone. If he had stayed, the creature would have been kind. Nobody is born a monster.',
    },
  }),
  build(heart, {
    id: 'heart', title: 'The Tell-Tale Heart', titleAz: 'Sirri açan ürək', author: 'Edqar Allan Po', level: 'C1',
    note: 'Hekayənin əvvəli, 1843-cü il orijinal mətni (ixtisarla)',
    quiz: [
      { q: 'What does the narrator say drove him to the crime?', options: ['The old man’s gold', 'The old man’s eye', 'An old insult'], correct: 1 },
      { q: 'How does he try to prove that he is not mad?', options: ['By describing how carefully he acted', 'By denying the crime', 'By quoting a doctor'], correct: 0 },
      { q: 'What woke the old man on the eighth night?', options: ['The light of the lantern', 'A knock at the door', 'The narrator’s thumb slipping on the fastening'], correct: 2 },
    ],
    writing: {
      prompt: 'Bu danışana inanmaq olarmı? Mətndən nümunə gətirərək 5–6 cümlə yaz.', use: ['nervous', 'cautious', 'mad'],
      sample: 'The narrator insists that he is not mad, yet everything he says suggests the opposite. He is proud of how cautious he was, as if careful planning proved his sanity. He admits that he is dreadfully nervous. He also confesses that he loved the man he killed. For these reasons, I find it difficult to trust him.',
    },
  }),
  build(dracula, {
    id: 'dracula', title: 'Dracula', titleAz: 'Drakula', author: 'Brem Stoker', level: 'C1',
    note: 'Romandan səhnələr, 1897-ci il orijinal mətni (ixtisarla)',
    quiz: [
      { q: 'What surprised Harker about the Count’s hand?', options: ['It was strong but as cold as ice.', 'It was covered in blood.', 'It was weak and trembling.'], correct: 0 },
      { q: 'Why did Harker start while he was shaving?', options: ['He heard a loud noise.', 'The mirror broke.', 'The Count was behind him, yet the mirror did not show him.'], correct: 2 },
      { q: 'How did Harker’s feelings change at the window?', options: ['From interest to terror', 'From terror to relief', 'From anger to pity'], correct: 0 },
    ],
    writing: {
      prompt: 'Harkerin yerində olsaydın, qaladan necə qaçardın? 5–6 cümlə yaz.', use: ['castle', 'escape', 'despite'],
      sample: 'Despite my fear, I would pretend that I had noticed nothing. I would study the castle carefully by day, while the Count was resting. Once I had found the key, I would escape through the main door. I would not dare to climb down the wall. Nobody would believe my story afterwards.',
    },
  }),
]

/** News retold for learners in our own words, easiest first. Each has one page and one picture. */
export const articles: Story[] = [
  build(shrew, {
    id: 'shrew', title: 'A Tiny New Animal', titleAz: 'Dağlarda yeni heyvan tapıldı', author: 'Elm xəbəri', level: 'A1',
    note: 'Kolorado Universitetinin xəbəri əsasında, sadə dildə',
    news: { date: '15 dekabr 2026', source: 'University of Colorado Boulder', url: 'https://www.colorado.edu/today/2026/12/15/cu-scientists-discover-first-new-land-mammal-us-8-decades' },
    quiz: [
      { q: 'Where does the shrew live?', options: ['In a house', 'In the mountains', 'In a river'], correct: 1 },
      { q: 'What does it eat?', options: ['Insects', 'Apples', 'Cake'], correct: 0 },
      { q: 'How many shrews of this kind have scientists found?', options: ['400', 'Eight', 'Nine'], correct: 2 },
    ],
    writing: {
      prompt: 'Sevdiyin heyvan haqqında 3 cümlə yaz: o necədir, nə yeyir, harada yaşayır?', use: ['animal', 'eat', 'live'],
      sample: 'My favourite animal is the cat. It is small and clever. Cats eat fish and live in our homes.',
    },
  }),
  build(baboon, {
    id: 'baboon', title: 'Monkeys That Like Difficult Games', titleAz: 'Çətin oyunu sevən meymunlar', author: 'Heyvanlar aləmi', level: 'A2',
    note: '“PLOS One” jurnalındakı araşdırma əsasında, sadə dildə',
    news: { date: '24 dekabr 2026', source: 'ScienceDaily, PLOS', url: 'https://www.sciencedaily.com/releases/2026/12/261222065115.htm' },
    quiz: [
      { q: 'What did most baboons choose?', options: ['The easiest game', 'The hardest game', 'Sleep'], correct: 0 },
      { q: 'What was different about Mako and Lome?', options: ['They never played.', 'They often chose harder games.', 'They got more food.'], correct: 1 },
      { q: 'Who made the baboons play?', options: ['The scientists', 'Mako', 'Nobody'], correct: 2 },
    ],
    writing: {
      prompt: 'Sən nə öyrənməyi sevirsən və niyə? 3–4 cümlə yaz.', use: ['learn', 'because', 'enjoy'],
      sample: 'I enjoy learning English because I like stories. It is sometimes difficult. I learn five new words every day.',
    },
  }),
  build(saqqara, {
    id: 'saqqara', title: 'A Prince’s Secret Under the Sand', titleAz: 'Qumun altındakı şahzadə sirri', author: 'Arxeologiya', level: 'B1',
    note: '“Associated Press” xəbərindəki faktlar əsasında yazılıb',
    news: { date: '21 dekabr 2026', source: 'Associated Press, Phys.org', url: 'https://phys.org/news/2026-12-archaeologists-egypt-burial-shaft-linked.html' },
    quiz: [
      { q: 'Who did the shaft belong to, according to officials?', options: ['A queen of Cairo', 'Prince Khaemwaset', 'An archaeologist'], correct: 1 },
      { q: 'How long had the team worked there?', options: ['Eleven years', 'Two months', 'Five years'], correct: 2 },
      { q: 'Why do some people call the prince the first Egyptologist?', options: ['He repaired old monuments.', 'He wrote a book about Egypt.', 'He found the shaft.'], correct: 0 },
    ],
    writing: {
      prompt: 'Şəhərində hansı qədim abidə var? Onu 4–5 cümlə ilə təsvir et.', use: ['ancient', 'which', 'build'],
      sample: 'There is an ancient tower in Baku. It was built many centuries ago near the sea. Nobody knows exactly why it was built, which makes it interesting. I visit it with my friends.',
    },
  }),
  build(artemis, {
    id: 'artemis', title: 'The Long Way Back to the Moon', titleAz: 'Aya qayıdışın uzun yolu', author: 'Kosmos', level: 'B2',
    note: 'NASA-nın dekabr xəbərləri əsasında yazılıb',
    news: { date: '23 dekabr 2026', source: 'NASA', url: 'https://www.nasa.gov/blogs/artemis/' },
    quiz: [
      { q: 'What will the Artemis III crew do?', options: ['Land on the Moon', 'Test joining with landers near Earth', 'Fly to Mars'], correct: 1 },
      { q: 'What is the extra engine stage for?', options: ['Bringing the crew closer to the Moon’s surface', 'Taking pictures', 'Landing on Earth'], correct: 0 },
      { q: 'What happened earlier this year?', options: ['Artemis III was launched.', 'A lander was lost.', 'A crew flew around the Moon.'], correct: 2 },
    ],
    writing: {
      prompt: 'İnsanların Aya qayıtması vacibdir? 4–5 cümlə ilə fikrini yaz.', use: ['although', 'space', 'would'],
      sample: 'Although space missions are expensive, I think they are important. They help scientists to develop new machines. A new landing would also make young people interested in science. Of course, the crew must be safe.',
    },
  }),
  build(brain, {
    id: 'brain', title: 'Learning in a Single Moment', titleAz: 'Beyin bir anda necə öyrənir?', author: 'Beyin və öyrənmə', level: 'C1',
    note: '“Nature” jurnalındakı araşdırma əsasında yazılıb',
    news: { date: '23 dekabr 2026', source: 'MIT News', url: 'https://news.mit.edu/2026/study-may-explain-how-adult-brain-can-learn-new-information-quickly-1223' },
    quiz: [
      { q: 'What did the prevailing theory claim?', options: ['Connections strengthen through repetition.', 'Adults cannot learn.', 'Memory is stored in the eyes.'], correct: 0 },
      { q: 'What happened when the signals were blocked?', options: ['The mice fell asleep.', 'The mice learned faster.', 'The mice could not learn which film brought a reward.'], correct: 2 },
      { q: 'Why does the author urge caution?', options: ['The study is old.', 'It was carried out on mice.', 'The results were never published.'], correct: 1 },
    ],
    writing: {
      prompt: 'Sən yeni sözləri ən yaxşı necə yadda saxlayırsan? 5–6 cümlə yaz.', use: ['memory', 'repetition', 'nevertheless'],
      sample: 'I used to rely on repetition alone. Nevertheless, I noticed that a surprising sentence stayed in my memory at once. These days I connect every new word with a scene from a story. I also say it aloud. This method takes longer, but I forget far less.',
    },
  }),
]
export const texts = [...stories, ...articles]

export const storiesAt = (level: Level) => stories.filter((s) => s.level === level)
/** Texts outside the library (podcasts) whose sentences can also be on a card. */
export const spoken = new Map<string, Sentence[]>()
export const sentenceAt = (id: string, index: number): Sentence | undefined => (storyById(id)?.sentences ?? spoken.get(id))?.[index]
export const storyById = (id: string) => texts.find((s) => s.id === id)

/** Level of the easiest text a word appears in. */
export const wordLevel = new Map<string, Level>()
for (const l of LEVELS) for (const s of texts) if (s.level === l) for (const w of s.words) if (!wordLevel.has(w)) wordLevel.set(w, l)

export interface Usage { en: string; az: string; source?: string; storyId?: string; index?: number }

/** Every place a word is used: the written example first, then lines from the stories. */
export function usages(word: string, skip?: { storyId: string; index: number }): Usage[] {
  const out: Usage[] = []
  const e = glossary.get(word)?.example
  if (e) out.push(e)
  for (const s of texts)
    for (const x of s.sentences) {
      if (skip && skip.storyId === s.id && skip.index === x.index) continue
      if (pieces(x.en).some((p) => p.word === word))
        out.push({ en: x.en, az: x.az, source: s.titleAz, storyId: s.id, index: x.index })
    }
  return out
}
