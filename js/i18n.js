/* Three languages (HU default, EN, DE). The Hungarian text in the HTML is the key;
   elements marked data-t get their innerHTML swapped, data-ta="alt,title" swaps attributes. */
const D = {
  en: {
    'Átugrás': 'Skip', 'A malom': 'The mill', 'A malomban': 'Inside', 'Étlap': 'Menu', 'Programok': 'Events', 'Látogatás': 'Visit',
    'Kezdő': 'Home', 'Házirend': 'House rules',
    'Lézer': 'Laser', 'Hang': 'Sound', 'Menü': 'Menu',
    'Malom &amp; Macska Kávézó · Sopron-Bánfalva': 'Mill &amp; Cat Café · Sopron-Bánfalva',
    'Macska kávézó': 'Cat café', 'a Kárpáti': 'in the', 'malomban': 'Kárpáti mill',
    'Útvonaltervezés': 'Directions', 'Nyitvatartás': 'Opening hours',
    'Max, a ragdoll': 'Max, the ragdoll', 'A cicafa lakója': 'Up on the cat tree', 'A logó a boltíves fülkében': 'The logo in the arched niche', 'A pult': 'The counter',
    'A Kárpáti malom': 'The Kárpáti mill',
    'A Malmacska nevében a malom és a macska találkozik. A kávézó a bánfalvi Kárpáti malomban, más néven Erdei malomban működik, a Rák-patak mentén.':
      'Malmacska means mill and cat in one word. The café is in the Kárpáti mill in Bánfalva, also known as the Forest Mill, on the Rák stream.',
    'A malmot levéltári adatok szerint a 17. század közepén építették, németül Waldmühle volt a neve. A Rák-patak felduzzasztott vize mintegy 350 éven át hajtotta a felülcsapó vízikereket és a három őrlőjáratot.':
      'According to archive records the mill was built in the mid-17th century; its German name was Waldmühle. For about 350 years the dammed water of the Rák stream drove the overshot wheel and three pairs of millstones.',
    'A felülcsapó kerék átmérője 5 méter.': 'The overshot wheel is 5 metres across.',
    '1600-as évek közepe': 'Mid-1600s', 'Felépül a malom.': 'The mill is built.',
    '1700-as évek eleje': 'Early 1700s', 'Mühl Lőrinc megveszi a malmot, utódai öt generáción át molnárok.': 'Lőrinc Mühl buys the mill; his descendants are millers for five generations.',
    'Mühl Sámuel elvégzi az utolsó nagy felújítást. Az évszám ma is ott van a mestergerendán.': 'Sámuel Mühl carries out the last major renovation. The year is still carved into the main beam.',
    '2022. szeptember 21.': '21 September 2022', 'Megnyílik a Malmacska, Sopron első macskás kávézója.': 'Malmacska opens, the first cat café in Sopron.',
    'A malom saját oldala': 'The mill’s own website',
    'A Kárpáti malom története, régi képei és egy 3D séta a malom belsejében.': 'The history of the Kárpáti mill, old photographs and a 3D walk through the mill.',
    'Tovább a malom oldalára': 'Go to the mill’s website',
    'A cicák a kávézóban élnek, saját szobájuk is van, ahová bármikor visszavonulhatnak. 2023-ban hat cica lakott itt: <b>Max</b>, <b>Kiskárpáti</b>, <b>Besamel</b>, <b>Amszet</b>, <b>Minnie</b> és <b>Axel</b>.':
      'The cats live in the café and have a room of their own they can retreat to at any time. In 2023 six cats lived here: <b>Max</b>, <b>Kiskárpáti</b>, <b>Besamel</b>, <b>Amszet</b>, <b>Minnie</b> and <b>Axel</b>.',
    'Max': 'Max', 'ragdoll, a közönség kedvence': 'ragdoll, everyone’s favourite',
    'A nagy terem': 'The main room', 'a mennyezeten cicahidak': 'cat bridges under the ceiling',
    'A cicafán': 'On the cat tree', 'a lakók a magasban pihennek': 'the residents rest up high',
    'Az ablakok alatt': 'Under the windows', 'a 17. századi malom vastag falai': 'the thick walls of the 17th-century mill',
    'Vendégségben': 'Visiting', 'a cicák akkor jönnek, amikor kedvük tartja': 'the cats come over when they feel like it',
    'A bejárat': 'The entrance', 'a régi malomajtó ma is a helyén van': 'the old mill door is still in place',
    'Kávékülönlegességek helyben pörkölt kávéból, forró csoki, teák, üdítők és sütemények, köztük nyers vegán torták is.':
      'Speciality coffee from beans roasted on site, hot chocolate, teas, soft drinks and cakes, including raw vegan cakes.',
    'Ma a pultnál': 'At the counter today', 'Kávék': 'Coffee', 'Kávékülönlegességek': 'Speciality coffee', 'helyben pörkölt': 'roasted on site',
    'Forró italok': 'Hot drinks', 'Forró csoki': 'Hot chocolate', 'tejszínhabbal is': 'also with whipped cream', 'Teák': 'Teas',
    'Hideg italok': 'Cold drinks', 'Üdítők': 'Soft drinks', 'A vitrinből': 'From the display case', 'Sütemények': 'Cakes',
    'Nyers vegán torták': 'Raw vegan cakes', 'Sós péksütemények': 'Savoury pastries', 'Helyben vagy elvitelre': 'Eat in or take away',
    'Az árakat és a napi sütemények listáját a pultnál találja. A kávé mellé a cicák társasága is jár.': 'Prices and the cakes of the day are at the counter. The cats’ company comes with every coffee.',
    'Elvitelre is kérhető': 'Take-away available', 'Vegán sütemény is van': 'Vegan cakes too',
    'Helyben pörkölt kávéból': 'From beans roasted on site', 'Tejszínhabbal is': 'Also with whipped cream', 'Gyümölcs- és fekete teák': 'Fruit and black teas',
    'Hűsítő, jéggel': 'Chilled, with ice', 'Köztük nyers vegán torták': 'Including raw vegan cakes',
    'A kávézóban rendszeresen vannak programok. Néhány a korábbiak közül, a következőket az Instagramon és a Facebookon hirdetik.':
      'The café holds events regularly. A few past ones are below; upcoming events are announced on Instagram and Facebook.',
    '2024. szept. 29.<br>vasárnap 9:00': '29 Sept 2024<br>Sunday 9:00', 'Cica-jóga': 'Cat yoga',
    'Reggeli jóga a cicák között, matracot adnak. Utána reggeli és kávé a kávézóban.': 'Morning yoga among the cats, mats provided. Breakfast and coffee in the café afterwards.',
    'Nőnap és<br>Valentin-nap': 'Women’s Day and<br>Valentine’s Day', 'Macskás délután felnőtteknek': 'Cat afternoon for adults',
    'Nőnapon és Valentin-napon felnőtteknek szóló, nyugodt délutánt tartunk a cicák társaságában.': 'On Women’s Day and Valentine’s Day we hold a quiet afternoon for adults in the company of the cats.',
    'Programot szervezne a malomban? Írjon:': 'Would you like to hold an event at the mill? Write to',
    'Kézfertőtlenítés': 'Clean hands', 'Belépéskor mindenki fertőtleníti a kezét, a cicák védelmében is.': 'Everyone disinfects their hands on arrival, for the cats’ sake too.',
    'Etetni tilos': 'No feeding', 'A cicák különleges étrenden vannak, tejet és tejszínt egyáltalán nem kaphatnak.': 'The cats are on a special diet and must never have milk or cream.',
    'Gyerekekkel is': 'Children welcome', 'Nincs korhatár. A kisgyerekekre a szülők figyelnek, hogy finoman bánjanak a cicákkal.': 'There is no age limit. Parents keep an eye on young children so they are gentle with the cats.',
    'Pihenőszoba': 'Let them sleep', 'Ha egy cica lefekszik és elalszik, hagyjuk aludni: nem simogatjuk, nem ébresztjük fel.': 'When a cat lies down and falls asleep, we let it sleep: no stroking, no waking it up.',
    'Cím': 'Address', 'Telefon': 'Phone', 'E-mail': 'Email', 'Közösségi': 'Social',
    'Impresszum': 'Legal notice', 'Adatkezelés': 'Privacy', 'Az oldal nem használ sütiket.': 'This site uses no cookies.',
    'Malmacska, vissza a tetejére': 'Malmacska, back to top', 'Fő menü': 'Main menu', 'Nyelv': 'Language',
    'Lézerpötty: a cica üldözi': 'Laser dot: the cat chases it', 'Hang be/ki': 'Sound on/off',
    'A Malmacska kerék formájú cicás logója': 'The Malmacska logo: a cat shaped like a mill wheel',
    'A Malmacska fő terme: boltíves ablakok, fonott lámpák, mustársárga párnák, a padlón egy vörös cica sétál.': 'The main room of Malmacska: arched windows, wicker lamps, mustard cushions, a ginger cat walking across the floor.',
    'Max, a kávézó ragdoll cicája a padlón pihen.': 'Max, the café’s ragdoll, resting on the floor.',
    'Egy fekete cica a cicafán.': 'A black cat on the cat tree.', 'Boltíves fülke a falon a kerék formájú cicás logóval.': 'An arched niche with the wheel-shaped cat logo.',
    'A kávézó pultja a kávégéppel.': 'The café counter with the coffee machine.',
    'Kerék formájú polc és a régi faajtó a malom folyosóján.': 'A wheel-shaped shelf and the old wooden door in the mill corridor.',
    'Max, a ragdoll a padlón fekszik egy cicaház mellett.': 'Max the ragdoll lying on the floor next to a cat house.',
    'A nagy terem a falon a kerék formájú logóval, a mennyezeten cicahidakkal.': 'The main room with the wheel logo on the wall and cat bridges on the ceiling.',
    'Fekete cica a cicafa egyik fülkéjében.': 'A black cat in a nook of the cat tree.', 'Párnázott pad a boltíves ablakok alatt.': 'A cushioned bench under the arched windows.',
    'Vendégek, a falipolcon egy hosszú szőrű cica pihen.': 'Guests, with a long-haired cat resting on a wall shelf.',
    'A bejárati folyosó a régi, kovácsoltvas pántos fa ajtóval.': 'The entrance corridor with the old wooden door and its wrought-iron hinges.',
    'Asztal a boltíves fülkében, a falon a kerék formájú cicás logó, fölötte fonott lámpa.': 'A table in the arched niche, the wheel-shaped cat logo on the wall and a wicker lamp above.',
    'Egy fekete cica fekszik a lábléc szélén, a farka lelóg, a szemével követi az egeret.': 'A black cat lying on the edge of the footer, tail hanging down, following the mouse with its eyes.',
    'Bezárás': 'Close', 'Kijelölve, másolható': 'Selected, ready to copy', 'Kimásolva: ': 'Copied: ',
    'Koppintson valahová, a cica utánamegy': 'Tap anywhere and the cat will follow', 'Mozgassa az egeret, a cica utánamegy': 'Move the mouse and the cat will follow',
    'IMP': '<p>Operator, registered office, tax number and hosting provider: being finalised.</p><p>Contact: malmacska@gmail.com, +36 20 808 1815</p>',
    'PRIV': '<p>This site collects no personal data, uses no cookies and does not track visitors. The full privacy notice is being finalised.</p>',
  },
  de: {
    'Átugrás': 'Überspringen', 'A malom': 'Die Mühle', 'A malomban': 'Drinnen', 'Étlap': 'Karte', 'Programok': 'Programm', 'Látogatás': 'Besuch',
    'Kezdő': 'Start', 'Házirend': 'Hausregeln',
    'Lézer': 'Laser', 'Hang': 'Ton', 'Menü': 'Menü',
    'Malom &amp; Macska Kávézó · Sopron-Bánfalva': 'Mühle &amp; Katze Café · Sopron-Bánfalva',
    'Macska kávézó': 'Katzencafé', 'a Kárpáti': 'in der', 'malomban': 'Kárpáti-Mühle',
    'Útvonaltervezés': 'Route planen', 'Nyitvatartás': 'Öffnungszeiten',
    'Max, a ragdoll': 'Max, die Ragdoll', 'A cicafa lakója': 'Oben auf dem Kratzbaum', 'A logó a boltíves fülkében': 'Das Logo in der Bogennische', 'A pult': 'Die Theke',
    'A Kárpáti malom': 'Die Kárpáti-Mühle',
    'A Malmacska nevében a malom és a macska találkozik. A kávézó a bánfalvi Kárpáti malomban, más néven Erdei malomban működik, a Rák-patak mentén.':
      'Im Namen Malmacska treffen sich Mühle (malom) und Katze (macska). Das Café liegt in der Kárpáti-Mühle in Bánfalva, auch Waldmühle genannt, am Rák-Bach.',
    'A malmot levéltári adatok szerint a 17. század közepén építették, németül Waldmühle volt a neve. A Rák-patak felduzzasztott vize mintegy 350 éven át hajtotta a felülcsapó vízikereket és a három őrlőjáratot.':
      'Laut Archivquellen wurde die Mühle Mitte des 17. Jahrhunderts erbaut; ihr deutscher Name war Waldmühle. Rund 350 Jahre lang trieb das gestaute Wasser des Rák-Bachs das oberschlächtige Wasserrad und drei Mahlgänge an.',
    'A felülcsapó kerék átmérője 5 méter.': 'Das oberschlächtige Rad hat einen Durchmesser von 5 Metern.',
    '1600-as évek közepe': 'Mitte des 17. Jh.', 'Felépül a malom.': 'Die Mühle wird erbaut.',
    '1700-as évek eleje': 'Anfang des 18. Jh.', 'Mühl Lőrinc megveszi a malmot, utódai öt generáción át molnárok.': 'Lőrinc Mühl kauft die Mühle; seine Nachkommen sind fünf Generationen lang Müller.',
    'Mühl Sámuel elvégzi az utolsó nagy felújítást. Az évszám ma is ott van a mestergerendán.': 'Sámuel Mühl führt die letzte große Renovierung durch. Die Jahreszahl steht noch heute am Hauptbalken.',
    '2022. szeptember 21.': '21. September 2022', 'Megnyílik a Malmacska, Sopron első macskás kávézója.': 'Malmacska öffnet, das erste Katzencafé in Sopron.',
    'A malom saját oldala': 'Die eigene Website der Mühle',
    'A Kárpáti malom története, régi képei és egy 3D séta a malom belsejében.': 'Die Geschichte der Kárpáti-Mühle, alte Fotos und ein 3D-Rundgang durch die Mühle.',
    'Tovább a malom oldalára': 'Zur Website der Mühle',
    'A cicák a kávézóban élnek, saját szobájuk is van, ahová bármikor visszavonulhatnak. 2023-ban hat cica lakott itt: <b>Max</b>, <b>Kiskárpáti</b>, <b>Besamel</b>, <b>Amszet</b>, <b>Minnie</b> és <b>Axel</b>.':
      'Die Katzen wohnen im Café und haben ein eigenes Zimmer, in das sie sich jederzeit zurückziehen können. 2023 lebten hier sechs Katzen: <b>Max</b>, <b>Kiskárpáti</b>, <b>Besamel</b>, <b>Amszet</b>, <b>Minnie</b> und <b>Axel</b>.',
    'Max': 'Max', 'ragdoll, a közönség kedvence': 'Ragdoll, der Liebling aller',
    'A nagy terem': 'Der große Raum', 'a mennyezeten cicahidak': 'Katzenbrücken unter der Decke',
    'A cicafán': 'Auf dem Kratzbaum', 'a lakók a magasban pihennek': 'die Bewohner ruhen ganz oben',
    'Az ablakok alatt': 'Unter den Fenstern', 'a 17. századi malom vastag falai': 'die dicken Mauern der Mühle aus dem 17. Jahrhundert',
    'Vendégségben': 'Zu Besuch', 'a cicák akkor jönnek, amikor kedvük tartja': 'die Katzen kommen, wann sie Lust haben',
    'A bejárat': 'Der Eingang', 'a régi malomajtó ma is a helyén van': 'die alte Mühlentür ist noch an ihrem Platz',
    'Kávékülönlegességek helyben pörkölt kávéból, forró csoki, teák, üdítők és sütemények, köztük nyers vegán torták is.':
      'Kaffeespezialitäten aus hauseigener Röstung, heiße Schokolade, Tees, Erfrischungsgetränke und Kuchen, auch rohe vegane Torten.',
    'Ma a pultnál': 'Heute an der Theke', 'Kávék': 'Kaffee', 'Kávékülönlegességek': 'Kaffeespezialitäten', 'helyben pörkölt': 'hauseigene Röstung',
    'Forró italok': 'Heißgetränke', 'Forró csoki': 'Heiße Schokolade', 'tejszínhabbal is': 'auch mit Sahne', 'Teák': 'Tees',
    'Hideg italok': 'Kalte Getränke', 'Üdítők': 'Erfrischungsgetränke', 'A vitrinből': 'Aus der Vitrine', 'Sütemények': 'Kuchen',
    'Nyers vegán torták': 'Rohe vegane Torten', 'Sós péksütemények': 'Herzhaftes Gebäck', 'Helyben vagy elvitelre': 'Hier oder zum Mitnehmen',
    'Az árakat és a napi sütemények listáját a pultnál találja. A kávé mellé a cicák társasága is jár.': 'Preise und die Kuchen des Tages finden Sie an der Theke. Zum Kaffee gibt es die Gesellschaft der Katzen dazu.',
    'Elvitelre is kérhető': 'Auch zum Mitnehmen', 'Vegán sütemény is van': 'Auch vegane Kuchen',
    'Helyben pörkölt kávéból': 'Aus hauseigener Röstung', 'Tejszínhabbal is': 'Auch mit Sahne', 'Gyümölcs- és fekete teák': 'Früchte- und Schwarztees',
    'Hűsítő, jéggel': 'Gekühlt, mit Eis', 'Köztük nyers vegán torták': 'Auch rohe vegane Torten',
    'A kávézóban rendszeresen vannak programok. Néhány a korábbiak közül, a következőket az Instagramon és a Facebookon hirdetik.':
      'Im Café gibt es regelmäßig Veranstaltungen. Hier einige vergangene; die nächsten werden auf Instagram und Facebook angekündigt.',
    '2024. szept. 29.<br>vasárnap 9:00': '29. Sept. 2024<br>Sonntag 9:00', 'Cica-jóga': 'Katzen-Yoga',
    'Reggeli jóga a cicák között, matracot adnak. Utána reggeli és kávé a kávézóban.': 'Morgen-Yoga zwischen den Katzen, Matten werden gestellt. Danach Frühstück und Kaffee im Café.',
    'Nőnap és<br>Valentin-nap': 'Frauentag und<br>Valentinstag', 'Macskás délután felnőtteknek': 'Katzennachmittag für Erwachsene',
    'Nőnapon és Valentin-napon felnőtteknek szóló, nyugodt délutánt tartunk a cicák társaságában.': 'Am Frauentag und am Valentinstag gibt es einen ruhigen Nachmittag für Erwachsene in Gesellschaft der Katzen.',
    'Programot szervezne a malomban? Írjon:': 'Sie möchten eine Veranstaltung in der Mühle organisieren? Schreiben Sie an',
    'Kézfertőtlenítés': 'Hände desinfizieren', 'Belépéskor mindenki fertőtleníti a kezét, a cicák védelmében is.': 'Beim Eintreten desinfizieren alle ihre Hände, auch zum Schutz der Katzen.',
    'Etetni tilos': 'Füttern verboten', 'A cicák különleges étrenden vannak, tejet és tejszínt egyáltalán nem kaphatnak.': 'Die Katzen bekommen eine besondere Kost, Milch und Sahne dürfen sie gar nicht bekommen.',
    'Gyerekekkel is': 'Auch mit Kindern', 'Nincs korhatár. A kisgyerekekre a szülők figyelnek, hogy finoman bánjanak a cicákkal.': 'Es gibt keine Altersgrenze. Eltern achten darauf, dass kleine Kinder sanft mit den Katzen umgehen.',
    'Pihenőszoba': 'Schlafende Katzen', 'Ha egy cica lefekszik és elalszik, hagyjuk aludni: nem simogatjuk, nem ébresztjük fel.': 'Wenn sich eine Katze hinlegt und einschläft, lassen wir sie schlafen: nicht streicheln, nicht wecken.',
    'Cím': 'Adresse', 'Telefon': 'Telefon', 'E-mail': 'E-Mail', 'Közösségi': 'Social Media',
    'Impresszum': 'Impressum', 'Adatkezelés': 'Datenschutz', 'Az oldal nem használ sütiket.': 'Diese Website verwendet keine Cookies.',
    'Malmacska, vissza a tetejére': 'Malmacska, nach oben', 'Fő menü': 'Hauptmenü', 'Nyelv': 'Sprache',
    'Lézerpötty: a cica üldözi': 'Laserpunkt: die Katze jagt ihn', 'Hang be/ki': 'Ton an/aus',
    'A Malmacska kerék formájú cicás logója': 'Das Malmacska-Logo: eine Katze in Form eines Mühlrads',
    'A Malmacska fő terme: boltíves ablakok, fonott lámpák, mustársárga párnák, a padlón egy vörös cica sétál.': 'Der Hauptraum des Malmacska: Bogenfenster, Korblampen, senfgelbe Kissen, eine rote Katze läuft über den Boden.',
    'Max, a kávézó ragdoll cicája a padlón pihen.': 'Max, die Ragdoll-Katze des Cafés, ruht auf dem Boden.',
    'Egy fekete cica a cicafán.': 'Eine schwarze Katze auf dem Kratzbaum.', 'Boltíves fülke a falon a kerék formájú cicás logóval.': 'Eine Bogennische mit dem radförmigen Katzenlogo.',
    'A kávézó pultja a kávégéppel.': 'Die Theke des Cafés mit der Kaffeemaschine.',
    'Kerék formájú polc és a régi faajtó a malom folyosóján.': 'Ein radförmiges Regal und die alte Holztür im Mühlengang.',
    'Max, a ragdoll a padlón fekszik egy cicaház mellett.': 'Max, die Ragdoll, liegt neben einem Katzenhaus auf dem Boden.',
    'A nagy terem a falon a kerék formájú logóval, a mennyezeten cicahidakkal.': 'Der große Raum mit dem Radlogo an der Wand und Katzenbrücken an der Decke.',
    'Fekete cica a cicafa egyik fülkéjében.': 'Eine schwarze Katze in einer Höhle des Kratzbaums.', 'Párnázott pad a boltíves ablakok alatt.': 'Eine gepolsterte Bank unter den Bogenfenstern.',
    'Vendégek, a falipolcon egy hosszú szőrű cica pihen.': 'Gäste, auf dem Wandregal ruht eine langhaarige Katze.',
    'A bejárati folyosó a régi, kovácsoltvas pántos fa ajtóval.': 'Der Eingangsflur mit der alten Holztür und ihren schmiedeeisernen Beschlägen.',
    'Asztal a boltíves fülkében, a falon a kerék formájú cicás logó, fölötte fonott lámpa.': 'Ein Tisch in der Bogennische, an der Wand das radförmige Katzenlogo, darüber eine Korblampe.',
    'Egy fekete cica fekszik a lábléc szélén, a farka lelóg, a szemével követi az egeret.': 'Eine schwarze Katze liegt am Rand der Fußzeile, der Schwanz hängt herab, ihre Augen folgen der Maus.',
    'Bezárás': 'Schließen', 'Kijelölve, másolható': 'Markiert, bereit zum Kopieren', 'Kimásolva: ': 'Kopiert: ',
    'Koppintson valahová, a cica utánamegy': 'Tippen Sie irgendwohin, die Katze folgt', 'Mozgassa az egeret, a cica utánamegy': 'Bewegen Sie die Maus, die Katze folgt',
    'IMP': '<p>Betreiber, Sitz, Steuernummer und Hosting-Anbieter: in Abstimmung.</p><p>Kontakt: malmacska@gmail.com, +36 20 808 1815</p>',
    'PRIV': '<p>Diese Website erhebt keine personenbezogenen Daten, verwendet keine Cookies und verfolgt keine Besucher. Die vollständige Datenschutzerklärung ist in Abstimmung.</p>',
  },
};
D.hu = {
  IMP: '<p>Üzemeltető, székhely, adószám és tárhelyszolgáltató: egyeztetés alatt.</p><p>Kapcsolat: malmacska@gmail.com, +36 20 808 1815</p>',
  PRIV: '<p>Az oldal nem gyűjt személyes adatot, nem használ sütiket és nem követi a látogatókat. A pontos adatkezelési tájékoztató egyeztetés alatt.</p>',
};

/* opening-hours wording per language */
const DAYS = {
  hu: ['Vasárnap', 'Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
};
const DAY_ON_HU = ['vasárnap', 'hétfőn', 'kedden', 'szerdán', 'csütörtökön', 'pénteken', 'szombaton'];
export const H = {
  hu: { day: (d) => DAYS.hu[d], closedDay: 'zárva', openTill: (c) => [`Most nyitva, ${c}:00-ig`, `Nyitva ${c}:00-ig`], opensToday: (o) => [`Ma ${o}:00-tól nyitva`, `Ma ${o}:00-tól`],
    closed: (d, o, tomorrow) => { const w = tomorrow ? 'holnap' : DAY_ON_HU[d]; return [`Zárva, nyitás ${w} ${o}:00-kor`, `Zárva, nyitás ${w}`]; }, nowOpen: 'Most nyitva', nowClosed: 'Most zárva', sunset: 'napnyugta', sunrise: 'napkelte' },
  en: { day: (d) => DAYS.en[d], closedDay: 'closed', openTill: (c) => [`Open now, until ${c}:00`, `Open until ${c}:00`], opensToday: (o) => [`Opens today at ${o}:00`, `Today from ${o}:00`],
    closed: (d, o, tomorrow) => { const w = tomorrow ? 'tomorrow' : 'on ' + DAYS.en[d]; return [`Closed, opens ${w} at ${o}:00`, `Closed, opens ${w}`]; }, nowOpen: 'Open now', nowClosed: 'Closed now', sunset: 'sunset', sunrise: 'sunrise' },
  de: { day: (d) => DAYS.de[d], closedDay: 'geschlossen', openTill: (c) => [`Jetzt geöffnet, bis ${c}:00`, `Geöffnet bis ${c}:00`], opensToday: (o) => [`Heute ab ${o}:00 geöffnet`, `Heute ab ${o}:00`],
    closed: (d, o, tomorrow) => { const w = tomorrow ? 'morgen' : 'am ' + DAYS.de[d]; return [`Geschlossen, öffnet ${w} um ${o}:00`, `Geschlossen, öffnet ${w}`]; }, nowOpen: 'Jetzt geöffnet', nowClosed: 'Jetzt geschlossen', sunset: 'Sonnenuntergang', sunrise: 'Sonnenaufgang' },
};

const LANGS = ['hu', 'en', 'de'];
let lang = 'hu';
try { const q = new URLSearchParams(location.search).get('lang'); const s = localStorage.getItem('mm-lang'); lang = LANGS.includes(q) ? q : LANGS.includes(s) ? s : 'hu'; } catch (e) { /* storage blocked */ }
const subs = [];
export const getLang = () => lang;
export const t = (hu) => (lang !== 'hu' && D[lang][hu] !== undefined ? D[lang][hu] : D.hu[hu] !== undefined ? D.hu[hu] : hu);
export const onLang = (fn) => subs.push(fn);

/* swap one element; the reveal effect wraps headings in .ln>span, so write into that when present */
function swap(el) {
  if (el.__k === undefined) el.__k = el.innerHTML.trim();
  const tgt = el.querySelector(':scope > .ln > span') || el;
  const v = t(el.__k); if (tgt.innerHTML !== v) tgt.innerHTML = v;
}
function swapAttr(el) {
  el.__ka = el.__ka || {};
  el.dataset.ta.split(',').forEach((a) => { if (el.__ka[a] === undefined) el.__ka[a] = el.getAttribute(a) || ''; el.setAttribute(a, t(el.__ka[a])); });
}
export function applyLang(root = document) {
  root.querySelectorAll('[data-t]').forEach(swap);
  root.querySelectorAll('[data-ta]').forEach(swapAttr);
  document.documentElement.lang = lang;
  document.querySelectorAll('#lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}
export function setLang(l) {
  if (!LANGS.includes(l) || l === lang) return;
  lang = l; try { localStorage.setItem('mm-lang', l); } catch (e) { /* ignore */ }
  applyLang(); subs.forEach((fn) => fn(l));
}
export function initLangSwitch() {
  document.querySelectorAll('#lang [data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
}
