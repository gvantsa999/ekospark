"""Static educational content for the hazard map.

Deliberately contains NO risk levels or statistics. Historical events are
listed only where they are widely documented, and the page tells readers to
verify them against official sources. Replace/extend with figures from the
National Environmental Agency or the Emergency Management Service.
"""

# slug, Georgian name, character, grid (col, row, colspan, rowspan), documented events
REGIONS = [
    {"slug": "samegrelo", "name": "სამეგრელო-ზემო სვანეთი", "grid": (1, 1, 2, 1),
     "about": "დასავლეთ საქართველოს რეგიონი, რომელიც შავი ზღვის სანაპიროდან მაღალმთიან სვანეთამდე ვრცელდება.", "events": []},
    {"slug": "racha", "name": "რაჭა-ლეჩხუმი და ქვემო სვანეთი", "grid": (3, 1, 1, 1),
     "about": "მთაგორიანი რეგიონი დასავლეთ საქართველოში.",
     "events": [{"year": "1991", "text": "რაჭის მიწისძვრა (29 აპრილი)."},
                {"year": "2023", "text": "შოვის ღვარცოფი ონის მუნიციპალიტეტში (3 აგვისტო)."}]},
    {"slug": "mtianeti", "name": "მცხეთა-მთიანეთი", "grid": (4, 1, 2, 1),
     "about": "აღმოსავლეთ კავკასიონის მაღალმთიანი რეგიონი, სადაც გადის სამხედრო გზა.",
     "events": [{"year": "2014", "text": "დევდორაკის ღვარცოფი დარიალის ხეობაში, ყაზბეგის მუნიციპალიტეტი (მაისი)."}]},
    {"slug": "kakheti", "name": "კახეთი", "grid": (6, 1, 1, 2),
     "about": "აღმოსავლეთ საქართველოს რეგიონი, ცნობილი მევენახეობით.", "events": []},
    {"slug": "guria", "name": "გურია", "grid": (1, 2, 1, 1),
     "about": "დასავლეთ საქართველოს დაბალმთიანი და ზღვისპირა რეგიონი.", "events": []},
    {"slug": "imereti", "name": "იმერეთი", "grid": (2, 2, 2, 1),
     "about": "დასავლეთ საქართველოს ცენტრალური რეგიონი.", "events": []},
    {"slug": "shida-kartli", "name": "შიდა ქართლი", "grid": (4, 2, 1, 1),
     "about": "ცენტრალური საქართველოს რეგიონი მტკვრის ხეობაში.", "events": []},
    {"slug": "tbilisi", "name": "თბილისი", "grid": (5, 2, 1, 1),
     "about": "საქართველოს დედაქალაქი მტკვრის ხეობაში.",
     "events": [{"year": "2015", "text": "მდინარე ვერეს წყალდიდობა (13-14 ივნისი)."}]},
    {"slug": "adjara", "name": "აჭარა", "grid": (1, 3, 1, 1),
     "about": "შავი ზღვის სანაპიროს და მთიანი რეგიონი სამხრეთ-დასავლეთ საქართველოში.", "events": []},
    {"slug": "samtskhe", "name": "სამცხე-ჯავახეთი", "grid": (2, 3, 3, 1),
     "about": "სამხრეთ საქართველოს მთიანი რეგიონი, რომელშიც ბორჯომის ხეობაც შედის.",
     "events": [{"year": "2008", "text": "ბორჯომის ხეობის ტყის ხანძარი (აგვისტო)."}]},
    {"slug": "kvemo-kartli", "name": "ქვემო ქართლი", "grid": (5, 3, 2, 1),
     "about": "სამხრეთ-აღმოსავლეთ საქართველოს რეგიონი.", "events": []},
]

SAFETY_BASICS = [
    "გაიგე ახლომდებარე უსაფრთხო ადგილები და ევაკუაციის გზები.",
    "შეინახე საევაკუაციო ჩანთა და საკონტაქტო ნომრები.",
    "ოფიციალური გაფრთხილებებისთვის მიჰყევი საგანგებო სიტუაციების მართვის სამსახურს. გადაუდებელი შემთხვევისას დარეკე 112-ზე.",
]
