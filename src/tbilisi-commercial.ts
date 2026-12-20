const cityPartnerSource = 'https://tbilisifm.ge/?page_id=3017'
const cityMarkets = {
  capital: ['თბილისი', 'ადგილობრივი ბიზნესის ან ქალაქის ღონისძიების კამპანიის მაგალითი.'],
  east: ['კახეთი', 'რეგიონული გაფართოების მაგალითი ადგილობრივი ღონისძიების გარშემო.'],
  kartli: ['ქვემო ქართლი', 'ადგილობრივი ბიზნესის ცნობადობის კამპანიის მაგალითი.'],
  west: ['იმერეთი', 'რეგიონული აუდიტორიისთვის ბრენდის გაცნობის მაგალითი.'],
  coast: ['აჭარა', 'სეზონური ღონისძიების პოპულარიზაციის მაგალითი.']
} as const
const cityFormats = {
  fm: ['FM აუდიორგოლი', 'აუდიო რგოლი სადგურის სამაუწყებლო ზონაში.'],
  digital: ['ციფრული განთავსება', 'ვებბანერი და ვებაუდიო შერჩეული აუდიტორიისთვის.'],
  television: ['პარტნიორი ტელევიზია', 'რეგიონული ტელევიზიის განთავსების მაგალითი. ხელმისაწვდომობა დასადასტურებელია.']
} as const

function cityPartnerNetwork() {
  return '<section class="city-partners" id="partners" aria-labelledby="city-partners-title">' +
    '<div class="section-title"><h2 id="city-partners-title">რეგიონული სარეკლამო ქსელი</h2><span class="section-note">სადემონსტრაციო სცენარი</span></div>' +
    '<p>რადიო თბილისის <a class="text-link" href="' + cityPartnerSource + '">ოფიციალური სარეკლამო გვერდი</a> აღწერს 26 რეგიონულ ტელეკომპანიასთან თანამშრომლობას. ' +
    'მიმდინარე პარტნიორები და განთავსების ხელმისაწვდომობა დაზუსტებას საჭიროებს.</p>' +
    '<div class="city-partner-grid"><form id="city-partner-form">' +
    '<label>სცენარის რეგიონი<select name="market">' + Object.entries(cityMarkets).map(([id, [label]]) => option(id, label)).join('') + '</select></label>' +
    '<fieldset><legend>კამპანიის ფორმატები</legend>' +
    Object.entries(cityFormats).map(([id, [label]]) => '<label class="channel-option"><input type="checkbox" name="partner-format" value="' + id + '" checked> ' + label + '</label>').join('') +
    '</fieldset></form><div id="city-partner-preview" class="city-partner-preview" aria-live="polite"></div></div>' +
    '<p class="dash-note">Ads Manager-ის მოთხოვნაში შედის FM და ციფრული არხები. ტელევიზიის სცენარი წინასწარი განხილვისთვისაა და ცალკე შეთანხმებას საჭიროებს.</p></section>'
}

function renderCityPartnerPreview() {
  const form = root.querySelector<HTMLFormElement>('#city-partner-form')
  const preview = root.querySelector<HTMLElement>('#city-partner-preview')
  if (!form || !preview) return
  const data = new FormData(form)
  const [market, concept] = cityMarkets[data.get('market') as keyof typeof cityMarkets]
  const selected = Object.entries(cityFormats).filter(([id]) => data.getAll('partner-format').includes(id))
  preview.innerHTML = '<h3>კამპანიის მონახაზი · ' + market + '</h3><p>' + concept + '</p>' +
    (selected.length ? '<ul>' + selected.map(([, [label, info]]) => '<li><strong>' + label + '</strong> · ' + info + '</li>').join('') + '</ul>' :
      '<p>აირჩიე ფორმატი კამპანიის მონახაზისთვის.</p>')
}

const cityCampaigns = {
  local: { label: 'ადგილობრივი ბიზნესი', goal: goals[2], region: 'თბილისი' },
  event: { label: 'ღონისძიება', goal: goals[1], region: 'თბილისი' },
  awareness: { label: 'ბრენდის ცნობადობა', goal: goals[0], region: 'თბილისი' },
  expansion: { label: 'რეგიონული გაფართოება', goal: goals[0], region: 'მთელი საქართველო' }
} as const
const cityAudiences = ['ქალაქის ფართო აუდიტორია', 'ადგილობრივი მომხმარებლები', 'კულტურისა და ღონისძიებების აუდიტორია', 'რეგიონული აუდიტორია'] as const
const cityCampaignAudience: Record<keyof typeof cityCampaigns, typeof cityAudiences[number]> = {
  local: cityAudiences[1], event: cityAudiences[2], awareness: cityAudiences[0], expansion: cityAudiences[3]
}

function cityCampaignExamples() {
  return '<section class="city-ad-examples"><div class="section-title"><h2>კამპანიის მაგალითები</h2></div><div>' +
    Object.entries(cityCampaigns).map(([id, campaign]) => '<button class="button button-outline" type="button" data-city-campaign="' +
      id + '">' + campaign.label + ' ' + icon('arrows', 15) + '</button>').join('') + '</div></section>'
}

function cityCampaignSummary(brief: Brief) {
  return '<dl class="city-campaign-summary"><div><dt>მიზანი</dt><dd>' + brief.goal + '</dd></div>' +
    '<div><dt>სამიზნე რეგიონი</dt><dd>' + brief.region + (brief.district ? ' · ' + brief.district : '') + '</dd></div>' +
    '<div><dt>სამიზნე აუდიტორია</dt><dd>' + escapeHtml(brief.audience ?? '') + '</dd></div>' +
    '<div><dt>ვადა და ბიუჯეტი</dt><dd>' + brief.days + ' დღე · ' + money(brief.budget) + '</dd></div>' +
    '<div><dt>განთავსების არხები</dt><dd>' + brief.channels.map(channel => channelLabels[channel]).join(' + ') + (brief.partnerTV ? ' · პარტნიორი TV (სცენარი)' : '') + '</dd></div></dl>'
}
