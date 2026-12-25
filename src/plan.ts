import { LEVELS, stories, storiesAt, storyById, type Story } from './content/library'
import { podcasts, type Podcast } from './content/podcasts'
import { dayKey, dueCards, type State } from './store'
import type { IconName } from './ui/bits'

export type Skill = 'read' | 'cards' | 'listen' | 'talk' | 'build'
export interface Step { skill: Skill; icon: IconName; done: boolean; href: string; title: string; detail: string }

/** The book to go on with, or the first unread one at the reader's level. */
export function nextStory(s: State): Story {
  const mine = LEVELS.indexOf(s.level)
  const current = s.lastStory && !(s.lastStory in s.finished) ? storyById(s.lastStory) : undefined
  return (current && stories.includes(current) ? current : undefined)
    ?? stories.find((x) => LEVELS.indexOf(x.level) >= mine && !(x.id in s.finished))
    ?? stories.find((x) => !(x.id in s.finished)) ?? storiesAt(s.level)[0]
}

/** An episode not heard yet, as close to the reader's level as there is. */
export function nextPodcast(s: State): Podcast {
  const far = (p: Podcast) => Math.abs(LEVELS.indexOf(p.level) - LEVELS.indexOf(s.level))
  return [...podcasts].sort((a, b) => Number(a.id in s.heard) - Number(b.id in s.heard) || far(a) - far(b))[0]
}

/** Today's lesson: five short steps, one for each skill. */
export function lesson(s: State): Step[] {
  const story = nextStory(s)
  const day = s.days[dayKey()] ?? {}
  const due = dueCards(s).length
  const total = Object.keys(s.cards).length
  return [
    { skill: 'read', icon: 'words', done: !!day.read, href: `#/read/${story.id}`, title: 'Bir səhifə oxu', detail: story.titleAz },
    {
      skill: 'cards', icon: 'cards', done: (day.cards ?? 0) >= 5 || (!!day.cards && due === 0),
      href: '#/practice/cards', title: 'Kartları təkrarla',
      detail: due ? `${due} kart gözləyir` : total ? 'Bu gün üçün kart qalmayıb' : '5 yeni sözlə başla',
    },
    { skill: 'listen', icon: 'listen', done: !!day.listen, href: `#/listen/${nextPodcast(s).id}`, title: 'Podkast dinlə', detail: nextPodcast(s).titleAz },
    { skill: 'talk', icon: 'chat', done: !!day.talk, href: `#/chat/${story.id}`, title: 'Danış', detail: 'Kitabın qəhrəmanı ilə' },
    { skill: 'build', icon: 'build', done: !!day.write, href: '#/practice/build', title: 'Cümlə qur', detail: '3 cümlə, ingiliscə' },
  ]
}
