const cityClock = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tbilisi'
})
const cityDate = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'Asia/Tbilisi'
})

function cityProgramme(now = new Date()) {
  const clock = cityClock.formatToParts(now)
  const weekday = clock.find(part => part.type === 'weekday')?.value
  const time = clock.find(part => part.type === 'hour')?.value + ':' + clock.find(part => part.type === 'minute')?.value
  const brand = brands.tbilisi
  const shows = weekday === 'Sat' || weekday === 'Sun' ? brand.weekend : brand.shows
  const todayNext = shows.find(show => show.time > time)
  return {
    current: shows.filter(show => show.time <= time).at(-1)?.title ?? brand.sound,
    next: todayNext ?? ((weekday === 'Fri' || weekday === 'Sat') ? brand.weekend[0] : brand.shows[0]),
    tomorrow: !todayNext
  }
}

function cityProgrammeStrip() {
  const { current, next, tomorrow } = cityProgramme()
  return '<section class="shell city-onair" aria-label="სადემონსტრაციო პროგრამა">' +
    '<div><span class="city-label">პროგრამა ახლა · დემო</span><strong>' + current + '</strong></div>' +
    '<div><span class="city-label">' + (tomorrow ? 'ხვალ' : 'შემდეგ') + ' · ' + next.time + '</span><strong>' + next.title + '</strong></div>' +
    '<a class="text-link" href="#tbilisi/schedule">განრიგი ' + icon('arrows', 15) + '</a>' +
    '<button class="button primary" type="button" data-play>' + icon('play', 18) + ' დემოს მოსმენა</button></section>'
}

function cityDock() {
  return '<aside class="city-dock" aria-label="რადიო თბილისი FM 93.5, დემო პლეერი"><div class="shell">' + player('tbilisi') + '</div></aside>'
}

function cityArticleCredits(article: Article) {
  const meta = cityMetadata.get(article.id)
  const minutes = Math.max(1, Math.ceil(article.body.trim().split(/\s+/).length / 180))
  let publication = ''
  if (meta) {
    const instant = Date.parse(meta.publishedAt)
    const dateParts = cityDate.formatToParts(instant)
    const timeParts = cityClock.formatToParts(instant)
    const dateValue = (key: string) => dateParts.find(part => part.type === key)?.value
    const timeValue = (key: string) => timeParts.find(part => part.type === key)?.value
    publication = '<time datetime="' + meta.publishedAt + '">' + dateValue('day') + ' ' +
      months[Number(dateValue('month')) - 1] + ' ' + dateValue('year') + ' · ' +
      timeValue('hour') + ':' + timeValue('minute') + '</time><span>სადემონსტრაციო რედაქცია</span>'
  }
  return '<div class="city-article-credits">' + publication + '<span>' + minutes +
    ' წთ საკითხავი</span><button class="text-link" type="button" data-city-share>ბმულის კოპირება</button></div>'
}

async function shareCityArticle() {
  const url = location.href
  try {
    await navigator.clipboard.writeText(url)
    showNotice('სტატიის ბმული დაკოპირდა.')
  } catch {
    openModal('<div class="modal-head">' + modalClose() + '<h2 id="modal-title">სტატიის ბმული</h2>' +
      '<label for="city-article-url">დააკოპირე ბმული</label><input id="city-article-url" readonly value="' +
      escapeHtml(url) + '"></div>')
    modal.querySelector<HTMLInputElement>('#city-article-url')?.select()
  }
}

function relatedCityArticles(article: Article) {
  const district = cityMetadata.get(article.id)?.district
  const score = (candidate: Article) => Number(candidate.category === article.category) +
    2 * Number(Boolean(district && cityMetadata.get(candidate.id)?.district === district))
  const related = articlesFor('tbilisi').filter(card => card.id !== article.id).sort((a, b) => score(b) - score(a)).slice(0, 3)
  return related.length ? '<section class="city-related"><div class="section-title"><h2>მსგავსი მასალები</h2></div><div class="story-grid">' +
    related.map(card => storyCard(card)).join('') + '</div></section>' : ''
}

const cityEventDays = ['ორშაბათი', 'ოთხშაბათი', 'პარასკევი', 'შაბათი'] as const
const cityEvents = [
  [0, '18:00', 'საბურთალო', 'ხმოვანი რუკის სახელოსნო', 'საცდელი პროგრამა ქალაქის ხმების ჩასაწერად.'],
  [1, '19:00', 'ჩუღურეთი', 'ვინილის მოსმენის საღამო', 'სადემონსტრაციო შეხვედრა მუსიკალური ალბომების გასაცნობად.'],
  [2, '17:30', 'დიდუბე', 'ადგილობრივი დიზაინის გამოფენა', 'გამოგონილი პროგრამა მცირე სახელოსნოების ნამუშევრებისთვის.'],
  [3, '11:00', 'მთაწმინდა', 'არქიტექტურული გასეირნება', 'სადემონსტრაციო მარშრუტი ძველი ქუჩების გასაცნობად.'],
  [3, '16:00', 'გლდანი', 'სამეზობლო სპორტის დღე', 'საცდელი პროგრამა გუნდური თამაშებისთვის.']
] as const

function cityEventList(day: string) {
  return '<ul class="city-event-list">' + cityEvents.filter(event => day === '' || String(event[0]) === day)
    .map(([index, time, district, title, summary]) => '<li><div><time datetime="' + time + '">' + time +
      '</time><span>' + cityEventDays[index] + '</span></div><div><span class="eyebrow">' + district +
      '</span><h3>' + title + '</h3><p>' + summary + '</p></div></li>').join('') + '</ul>'
}

function cityCalendar() {
  return '<section class="shell city-calendar" id="events" aria-labelledby="city-events-title">' +
    '<div class="section-title"><h2 id="city-events-title">ქალაქის კალენდარი</h2><span class="section-note">სადემონსტრაციო კვირა</span></div>' +
    '<div class="category-nav" role="group" aria-label="კალენდრის დღეები">' +
    '<button type="button" data-city-day="" aria-pressed="true">ყველა დღე</button>' +
    cityEventDays.map((day, i) => '<button type="button" data-city-day="' + i + '" aria-pressed="false">' + day + '</button>').join('') +
    '</div><div id="city-event-results" aria-live="polite">' + cityEventList('') + '</div></section>'
}

const cityPresenterRoles = ['დილის წამყვანი', 'კულტურის მიმომხილველი', 'ქალაქის მიმომხილველი', 'მუსიკალური რედაქტორი'] as const

function cityHome() {
  const cards = articlesFor('tbilisi')
  const lead = cards.find(card => card.id === 'tbilisi-1') ?? cards[0]
  const features = ['tbilisi-city0003', 'tbilisi-city0008', 'tbilisi-city0002'].flatMap(id => cards.find(card => card.id === id && card !== lead) ?? [])
  return publicHeader('tbilisi') + '<main id="main" class="city-home">' + cityProgrammeStrip() +
    '<section class="shell city-front" aria-labelledby="city-front-title"><div class="section-title"><h1 id="city-front-title">თბილისის დღიური</h1>' +
    '<span class="section-note">სადემონსტრაციო მასალები</span></div>' +
    '<div class="city-front-grid">' + (lead ? storyCard(lead, true) : '<p class="empty">მასალები ჯერ არ არის.</p>') +
    '<section class="city-featured"><h2>ქალაქის რჩეული</h2>' +
    features.map(card => storyCard(card)).join('') + '</section></div></section>' +
    '<aside class="shell city-ad-strip" aria-label="სადემონსტრაციო რეკლამა"><div><span class="city-label">რეკლამა · დემო</span>' +
    '<h2>რეკლამა თბილისსა და რეგიონებში</h2><p>FM, ციფრული და პარტნიორი ტელევიზიის განთავსების მაგალითები.</p></div>' +
    '<a class="button button-outline" href="#tbilisi/advertise/partners">რეგიონული შესაძლებლობები ' + icon('arrows', 16) + '</a></aside>' +
    '<section class="shell content-section city-news" id="news"><div class="section-title"><h2>ქალაქის ამბები</h2></div>' + discovery('tbilisi') + '</section>' +
    cityCalendar() + '<section class="shell engagement-section city-engagement" id="engagement">' + engagementSection('tbilisi') + '</section>' +
    broadcasting('tbilisi') + '</main>' + bottom('tbilisi') + cityDock()
}

const cityQuizzes = {
  city: {
    title: 'რამდენად კარგად იცნობ თბილისს?',
    questions: [
      ['რომელი მდინარე კვეთს თბილისს?', ['რიონი', 'მტკვარი', 'ალაზანი'], 1, 'თბილისს მტკვარი კვეთს.'],
      ['როგორ ეწოდება თბილისის ისტორიულ უბანს, რომელიც გოგირდის აბანოებითაა ცნობილი?', ['აბანოთუბანი', 'დიდუბე', 'საბურთალო'], 0, 'გოგირდის აბანოები აბანოთუბანშია.'],
      ['სად ადის თბილისის ფუნიკულიორი?', ['ვაკეში', 'გლდანში', 'მთაწმინდაზე'], 2, 'ფუნიკულიორი მთაწმინდაზე ადის.']
    ]
  },
  landmarks: {
    title: 'გამოიცანი თბილისის ღირსშესანიშნაობა',
    questions: [
      ['რომელი ციხესიმაგრე გადაჰყურებს აბანოთუბანს?', ['ნარიყალა', 'ანანური', 'გონიო'], 0, 'ნარიყალა ძველი თბილისის ზემოთ დგას.'],
      ['რა ჰქვია ხმლითა და თასით გამოსახულ ქანდაკებას?', ['მედეა', 'ქართლის დედა', 'თამარ მეფე'], 1, 'ქართლის დედას ერთ ხელში ხმალი უჭირავს, მეორეში კი თასი.'],
      ['რომელი ხიდი აკავშირებს ერეკლე II-ის ქუჩის მხარეს რიყესთან?', ['მეტეხის ხიდი', 'ბარათაშვილის ხიდი', 'მშვიდობის ხიდი'], 2, 'მშვიდობის ხიდი მტკვრის ორ ნაპირს საფეხმავლო გზით აკავშირებს.']
    ]
  }
} as const
type CityQuiz = keyof typeof cityQuizzes

function cityQuizCards() {
  return '<div class="city-quiz-cards">' + Object.entries(cityQuizzes).map(([id, quiz]) => '<article class="interaction-card">' +
    '<span class="city-label">ქვიზი · ' + quiz.questions.length + ' კითხვა</span><h3>' + quiz.title + '</h3>' +
    '<button class="button button-outline" type="button" data-city-quiz="' + id + '">დაწყება ' + icon('arrows', 15) + '</button></article>').join('') + '</div>'
}

function openCityQuiz(id: CityQuiz) {
  const quiz = cityQuizzes[id]
  openModal('<div class="modal-head">' + modalClose() + '<h2 id="modal-title" tabindex="-1">' + quiz.title + '</h2></div>' +
    '<form id="city-quiz" class="city-quiz-form" data-quiz="' + id + '">' + quiz.questions.map(([question, choices], i) =>
      '<fieldset><legend>' + question + '</legend>' + choices.map((choice, j) =>
        '<label><input type="radio" name="answer-' + i + '" value="' + j + '" required> ' + choice + '</label>').join('') +
      '</fieldset>').join('') + '<button class="button primary" type="submit">შედეგის ნახვა</button></form>')
  modal.querySelector<HTMLElement>('#modal-title')?.focus()
}

function scoreCityQuiz(form: HTMLFormElement) {
  const id = form.dataset.quiz as CityQuiz
  const quiz = cityQuizzes[id]
  const data = new FormData(form)
  const answers = quiz.questions.map((_, i) => data.get('answer-' + i))
  if (!answers.every(answer => typeof answer === 'string' && /^[0-2]$/.test(answer))) return
  const score = quiz.questions.filter(([, , correct], i) => correct === Number(answers[i])).length
  recordActivity('tbilisi', activity => { activity.quiz ??= 0 })
  openModal('<div class="modal-head">' + modalClose() + '<p>' + quiz.title + '</p><h2 id="modal-title" tabindex="-1">' +
    score + ' / ' + quiz.questions.length + ' სწორი პასუხი</h2></div><div class="city-quiz-form"><ol>' +
    quiz.questions.map(([, choices, correct, reason], i) => '<li><strong>' + (correct === Number(answers[i]) ? 'სწორია' : 'სწორი პასუხი') +
      ' · ' + choices[correct] + '</strong><p>' + reason + '</p></li>').join('') + '</ol><button type="button" class="button button-outline" data-city-quiz="' +
    id + '">თავიდან ცდა</button></div>')
  modal.querySelector<HTMLElement>('#modal-title')?.focus()
}
