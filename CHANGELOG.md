# Historiku i ndryshimeve

Çka ka ndryshuar në secilin version, i riu më lart. Numri që shihet te fundi i faqes së
aplikacionit është pikërisht ky, pra një pajisje që shfaq një numër të vjetër po mban ende një kopje
të vjetër të aplikacionit.

Numërimi ndjek [semver](https://semver.org/lang/sq/): shifra e mesme rritet kur shtohet diçka e re,
e fundit kur rregullohet diçka, dhe e para vetëm kur ndryshon vetë forma e produktit — deri tani një
herë, te `2.0.0`, kur të dhënat mësuan të dalin nga shfletuesi. Datat janë ato të commit-it që e
ngriti versionin.

## [2.42.0] - 2026-12-07

### Shtuar
- **Servisi i vogël dhe i madh.** Butoni **«Servis»** te faqja Makina hap një shpenzim te «Servis & Gomat» ku
  shënoni a ishte servisi i vogël (vaji i motorit, filtrat) apo i madh (kaishi i motorit), dhe kilometrazhën.
  Paneli i ri **«Servisi»** tregon kilometrazhën e tanishme, servisin e fundit, të radhësin dhe sa km mbeten -
  i verdhë nën 1000 km, i kuq kur ka kaluar. Parazgjedhur i vogli çdo 13 000 km dhe i madhi çdo 80 000 km;
  te **«Cilësimet»** i ndryshoni, dhe aty shkruani edhe kilometrazhën dhe servisin e fundit që e keni bërë
  para aplikacionit. Kilometrazha ecën vetë me kilometrat që shkruani te mbushjet, dhe te mbushja mund ta
  shkruani edhe saktë nga sahati (fusha opsionale «Kilometrazha»).
- **Disa makina.** Me **«Makinat»** shtoni dy-tri makina dhe u vini emrin. Te mbushja, servisi dhe shpenzimet
  e tjera të makinës zgjidhni cilës i takojnë, dhe faqja Makina i tregon veç e veç; secila ka servisin dhe
  kilometrazhën e vet. Shpenzimet e deritanishme i takojnë makinës së parë.
- **Veprimet e shpejta sipas jush.** Me **«Ndrysho»** zgjidhni cilat pllaka dalin në ballinë dhe me çfarë
  radhe. Tani dalin të grupuara si menyja (Financat, Planifikimi, Më Shumë), mund të shtoni edhe Grupet,
  Raportet, Vitin dhe Vendet, dhe pllakat tregojnë një shifër të vogël: transaksionet e muajit, bilancin,
  borxhin për t'u paguar, buxhetet mbi kufi, pagesat që duhen bërë, servisin e radhës. Në telefon dalin
  katër në rresht. **Makina** është tani edhe te veprimet e shpejta.

### Ndryshuar
- **Kilometrat e mbushjes i takojnë mbushjes së kaluar.** Kur e ktheni trip-in në zero sa herë që mbushni,
  kilometrat që shkruani te mbushja e radhës janë rruga që bëri mbushja e kaluar - edhe kur ishte vetëm
  20 €. Tani konsumi i llogaritet asaj, jo mbushjes së re: më parë 51 L pas 185 km dilnin 27,8 L/100 km.
  Formulari tregon cilës mbushje i takojnë kilometrat. Një mbushje e shkruar vetëm me para merr euro për
  100 km; litrat për 100 km dalin kur i keni shkruar litrat ose çmimin. Kush mbush gjithmonë plot zgjedh
  «Plot-plot» te Cilësimet e faqes Makina.

### Rregulluar
- «Kategoritë e makinës» i fshinte cilësimet e tjera të profilit (emrin, monedhën...) kur ruhej.

## [2.41.0] - 2026-12-05

### Shtuar
- **Faqja e re «Makina» - sa djeg dhe sa kushton makina.** Kur shtoni një shpenzim në kategorinë
  **Karburant**, formulari tani ka tri fusha: **Litra**, **Çmimi / L** dhe **Km nga mbushja e fundit**.
  Shkruani atë që keni përpara - litrat që tregon pompa, ose çmimin për litër, dhe litrat dalin vetë nga
  vlera - bashkë me kilometrat e numëruesit të rrugës (trip), dhe formulari tregon menjëherë sa
  **L/100 km** dhe sa **euro për 100 km** bëri ajo rrugë. Mënyra është ajo e çdo kompjuteri të makinës:
  mbusheni plot, ktheni numëruesin në zero, dhe herën tjetër litrat që hyjnë janë ato që u dogjën. Faqja
  **Makina** (te Planifikimi) i mbledh: konsumin mesatar, koston e karburantit për 100 km dhe çmimin
  mesatar për litër, karburantin gjithsej, dhe **gjithçka tjetër që merr makina** - servis e goma,
  regjistrim e kontroll teknik, larje, parkim e rrugë, sigurimi i makinës, garazhi - me grafikun muaj
  pas muaji dhe, kur ka kilometra, sa kushton makina për 100 km me gjithçka. Butoni **«Shpenzim
  Tjetër»** i shton këto drejtpërdrejt nga faqja, dhe lista **«Shpenzimet e tjera të makinës»** i tregon
  të gjitha bashkë, me prekje për t'i ndryshuar. Me **«Kategoritë e makinës»** zgjidhni vetë cilat
  kategori i takojnë makinës, p.sh. një kategori «Makina» që e keni krijuar vetë. Mesataret peshohen me kilometrat, pra një rrugë e gjatë vlen më
  shumë se një e shkurtër. Mbushjet mbeten transaksione të zakonshme (bilanci, buxhetet dhe limiti ditor
  i shohin si më parë), sinkronizohen bashkë me to, dhe një mbushje pa litra ose kilometra numërohet te
  shuma, por jo te konsumi.

### Ndryshuar
- **Çdo kategori që nuk konsumohet përditë është mujore që në fillim.** Te 2.39.0 vetëm «Karburant»
  dhe «Veshje» vinin të shënuara. Tani edhe qiraja, faturat, telefoni e interneti, blerjet shtëpiake,
  shëndetësia e barnat, higjiena, edukimi, udhëtimet, sporti, dhuratat, kreditë e këstet, fëmijët,
  kafshët, abonimet, bukuria, riparimet, teknologjia, sigurimet, taksat dhe servisi i makinës e kanë
  shenjën «Mujor» - edhe në librat ekzistues, jo vetëm në instalimet e reja. Ditore mbeten vetëm ato që
  harxhohen po atë ditë: ushqimi, kafet e restorantet, transporti publik, taksia e parkimi, argëtimi
  dhe «Shpenzime të Tjera». Ndryshon vetëm se si nis një shpenzim i ri; transaksionet e regjistruara
  më parë mbeten siç janë. Një kategori që e keni ruajtur vetë me ose pa shenjën e mban përgjigjen tuaj,
  dhe çdo kategori mund ta ndryshoni te Kategoritë.

## [2.40.0] - 2026-12-04

### Shtuar
- **Fotot e faturave mund të sinkronizohen.** Deri tani sinkronizimi çonte librin e llogarive, por
  fotot rrinin te pajisja ku u bënë: fatura e fotografuar me telefon nuk shihej kurrë në kompjuter,
  përveçse me arkivin ZIP. Tani te faqja **Sinkronizimi** ka një çelës të ri, **«Sinkronizo edhe fotot
  e faturave»**. Kur e ndizni, fotot ngarkohen te **Storage** i projektit tuaj Supabase - në një
  bucket privat me emrin e aplikacionit, `financare-faturat`, ku secili përdorues sheh vetëm dosjen e
  vet - dhe shkarkohen vetë në pajisjet e tjera, me miniaturën e krijuar atje. Çelësi vlen për të gjitha
  pajisjet njëherësh, sepse ruhet te profili. Një foto e fshirë në një pajisje fshihet edhe në të tjerat
  dhe te projekti; një foto e ngjeshur me «Ngjesh fotot ekzistuese» ngarkohet sërish me madhësinë e re.
  Fotot e shumta lëvizin me radhë, nga 30 njëherësh, pra ngarkimi i parë i një viti faturash bëhet në
  sfond pa e mbajtur peng sinkronizimin e transaksioneve; një foto që ende s'ka ardhur shkarkohet
  menjëherë kur e hapni. Kërkon **versionin 3 të skemës** së projektit: faqja e thotë vetë dhe butoni
  **«Përditëso projektin»** e hap skriptin te SQL Editor (një «Run»). Plani falas i Supabase jep 1 GB
  Storage për projekt - me madhësinë e zakonshme prej 100-300 KB për foto, mijëra fatura. Çelësi është
  i fikur derisa ta ndizni, dhe pa të sinkronizimi sillet saktësisht si më parë.

### Ndryshuar
- **«Fshi kopjen në cloud» fshin edhe fotot** që janë ngarkuar te projekti, jo vetëm rreshtat e
  tabelës - përndryshe do të mbeteshin aty pa i parë asnjë pajisje, duke zënë hapësirë.

## [2.39.0] - 2026-11-11

### Shtuar
- **Një kategori mund t'i ketë shpenzimet mujore vetë.** Karburanti, rrobat ose këpucët zgjasin javë,
  por duhej mbajtur mend t'u vihej shenja «Shpenzim mujor» çdo herë - dhe kur harrohej, limiti ditor
  dilte «u tejkalua» për një depo nafte. Tani te **Kategoritë**, në formularin e një kategorie
  shpenzimi, kutia **«Shpenzimet e reja janë mujore»** e bën këtë një herë e mirë: çdo shpenzim i ri
  aty vjen me kutinë të shënuar (formulari shkruan «Shënuar vetë» dhe nga cila kategori), pra ndahet
  mbi ditët e mbetura të muajit në vend që ta prishë ditën e sotme. Shenja te kategoria kryesore vlen
  edhe për nënkategoritë - «Karburant» mbulon edhe «Karburant › Naftë» - dhe kategoria merr shenjën
  «Mujor» te lista. Mbetet vetëm pikënisje: te një blerje e veçantë mund ta hiqni, një kuti e prekur
  me dorë nuk ndërrohet më kur ndërroni kategorinë, dhe shpenzimet e regjistruara më parë nuk
  ndryshojnë - përveç atyre të sotme: kur e shënoni kategorinë, aplikacioni pyet a t'i bëjë mujore edhe
  shpenzimet e sotme në të, që limiti i sotëm të rregullohet menjëherë. Shenja vlen edhe për pjesët e
  një fature të ndarë në disa kategori (nafta dhe buka në një faturë bëhen njëra mujore, tjetra ditore)
  dhe për shpenzimet që i paguani te **Grupet** ose që i sillni me **Importo nga CSV**. Në një
  instalim të ri, «Karburant» dhe «Veshje» vijnë të shënuara që në fillim; kategoritë tuaja ekzistuese
  nuk preken.
- **Disa transaksione bëhen mujore njëherësh.** Te **Transaksionet**, pasi zgjidhni rreshtat (kutitë
  majtas), butoni **«Bëji mujore»** i kthen të gjitha shpenzimet e zgjedhura - p.sh. pagesat e vjetra
  të borxhit dhe barazimet - me një prekje; kur të zgjedhurat janë tashmë mujore, butoni bëhet «Bëji
  ditore». Kutitë e zgjedhjes shfaqen tani edhe me një llogari të vetme.
- **Paneli tregon kur një raport me email nuk u dërgua**, me arsyen dhe butonin **«Provo sërish»**.
  Më parë kjo shkruhej vetëm te Cilësimet, ku nuk e shikon njeri çdo ditë.
- **Një prekje kur limiti ditor kuqet nga një blerje e vetme.** Kartela «Sa Mund të Shpenzoj Sot» vetëm
  e përshkruante zgjidhjen; tani ka butonat **«Bëje mujor»** (vetëm atë blerje) dhe **«Gjithmonë mujor:
  Karburant»** (e shënon kategorinë kryesore dhe e bën mujore edhe këtë blerje).
- **Kategoritë: kërkim dhe familje të palosura.** Me mbi 200 kategori, në telefon duhej rrëshqitur
  gjatë për një emër. Tani faqja ka fushën **«Kërko kategorinë»** (pa marrë parasysh ë/ç dhe shkronjat e
  mëdha), dhe nënkategoritë rrinë të palosura nën rreshtin «N nënkategori» derisa ta prekni. Gjatë
  kërkimit shfaqet vetëm drejtimi (shpenzim/hyrje) ku ka përputhje.
- **Shuma e çdo dite te Transaksionet në telefon.** Pranë «Sot», «Dje», «E hënë, 9 nëntor» del sa u
  shpenzua atë ditë (hyrjet dhe transferet nuk numërohen).

### Ndryshuar
- **Pagesat e borxheve regjistrohen si shpenzim mujor.** Kësti i kartelës ose i kredisë mbulon tërë
  muajin, por ngarkohej te dita kur paguhej dhe e nxinte limitin e asaj dite. Tani pagesa nga
  **Borxhet** («Pagesë borxhi») dhe «Ia ktheva borxhin» te **Transaksion i Ri** vijnë si mujore:
  paraja del njësoj nga bilanci, por ndahet mbi ditët e mbetura. Te formulari kutia mund të hiqet.
- **Barazimi i bilancit, kur mungojnë para, është shpenzim mujor.** Diferenca është shuma e blerjeve
  të vogla që nuk u shënuan gjatë javëve të kaluara, jo shpenzim i sotëm, kështu që nuk e prish më
  limitin e ditës kur barazoni. Barazimi kur ka më shumë para mbetet hyrje si më parë.
- Pagesat dhe barazimet e regjistruara më parë nuk ndryshojnë - te lista e transaksioneve, butoni me
  diell/kalendar i kthen në mujore një nga një.
- **Shumat te Transaksionet shkruhen si kudo tjetër** - «-37,04», jo «-37.04». Eksporti në Excel mbetet
  me numra të thjeshtë, që kolona të mblidhet.
- **Raportet me email nuk ndalen më pas pesë dështimeve.** Kur dërgimi dështonte (Resend, sesioni i
  skaduar, interneti), aplikacioni provonte sërish pas 6 orësh, por pas provës së pestë hiqte dorë fare -
  dhe raporti i javës dilte vetëm kur dikush e dërgonte me dorë, ditë më vonë. Tani pas pesë provave
  vazhdon të provojë një herë në ditë, deri sa të mbyllet periudha tjetër.

### Rregulluar
- **Kamera për kuponin fiskal dhe për «Prano me kamerë» hapet sërish.** Faqja i dërgonte
  shfletuesit një rregull sigurie që ia ndalonte vetes kamerën, prandaj «Hap kamerën» përgjigjej
  menjëherë «Kamera nuk u lejua» - edhe kur leja te telefoni ishte dhënë, dhe njësoj në aplikacionin e
  instaluar si në shfletues. Rregulli tani e lejon kamerën vetëm për vetë FinanCare-n; mikrofoni
  mbetet i ndaluar. Nëse e keni refuzuar ndonjëherë lejen, telefoni pyet sërish ose duhet lejuar te
  cilësimet e faqes.

## [2.38.0] - 2026-10-21

### Shtuar
- **Hua e dhënë mund të zbritet edhe nga llogaria, pa e prishur ditën.** Deri tani një hua e dhënë
  ishte vetëm shënim: paratë që i jepnit dikujt mbeteshin në bilanc, dhe limiti ditor vazhdonte të
  ndante para që nuk i kishit më. Tani, kur shtoni një **Hua e dhënë**, kutia **«Zbrite edhe nga
  llogaria»** (e shënjuar vetë) pyet nga cila llogari dolën paratë dhe me cilën kategori. Ato
  regjistrohen si **shpenzim mujor**: «Shpenzuar sot» nuk ndryshon, por limiti ditor zvogëlohet pak
  për çdo ditë që ka mbetur në muaj - 110 € të dhëna me 11 ditë të mbetura e ulin limitin 10 € në
  ditë, jo 110 € vetëm sot. Ndryshimi i shumës, datës ose llogarisë te shënimi e ndjek edhe
  transaksionin; heqja e shenjës e fshin atë.
- **Kur i jepni sërish dikujt që e keni në listë, shtohet te shënimi i tij.** Te «Më Kanë Borxh»,
  butoni **+** → **«Shtesë»** e rrit shumën që ju ka borxh dhe tani mund ta zbresë edhe nga llogaria,
  njëlloj si më sipër. Butoni **+** shfaqet tani edhe te huatë e arkivuara (ato që ju janë kthyer
  plotësisht), dhe një shtesë e nxjerr shënimin nga arkiva - nuk ka nevojë për një shënim të ri
  «Gzimi Borxh» pranë «Gzimi».
- **Hua dhe borxhe drejt nga formulari i transaksionit, pa shkuar te Borxhet.** Te **Transaksion i Ri**
  ka kutinë **«Hua / borxh me dikë»**. Te një shpenzim zgjidhni **«I dhashë hua»** ose **«Ia ktheva
  borxhin»**, te një hyrje **«Më ktheu huanë»** ose **«Mora hua»**, dhe shkruani emrin e personit.
  Nëse te Borxhet ka dikë me atë emër - edhe në arkivë, edhe kur e shkruani pa shkronja të mëdha ose
  pa «ë» - formulari pyet **«A është i njëjti person?»** dhe me një prekje transaksioni shtohet te
  shënimi i tij (hua e re si «Shtesë», kthimi si «Kthim»). Përndryshe, një hua e dhënë ose e marrë
  krijon vetë një shënim të ri me atë emër. Një kthim pa asnjë hua me atë emër nuk krijon gjë - ka
  shumë gjasa që emri të jetë shkruar gabim. «I dhashë hua» e shënon vetë shpenzimin si mujor, dhe
  ndryshimi më vonë i shumës ose datës së transaksionit e ndjek edhe shënimin te Borxhet.
- **Kategoritë e reja «Hua e Dhënë» (shpenzim) dhe «Hua e Marrë» (hyrje).** Deri tani huatë
  përfundonin te «Të Tjera» dhe humbnin në statistika. Ato shtohen vetë te lista e kategorive (edhe në
  pajisjet që e kanë hapur aplikacionin më parë), dhe formulari i zgjedh vetë sipas veprimit: «I
  dhashë hua» → Hua e Dhënë, «Mora hua» → Hua e Marrë, «Ia ktheva borxhin» → Kthim Borxhi Personal,
  «Më ktheu huanë» → Borxh i Kthyer. Një kategori e zgjedhur me dorë nuk ndërrohet.
- Huatë e regjistruara më parë nuk preken: një shënim i vjetër hapet me kutinë të pashënjuar, që të
  mos regjistrohet dy herë një hua që e keni shënuar tashmë me dorë si shpenzim.

## [2.37.1] - 2026-10-18

### Rregulluar
- **Një etiketë e sugjeruar zgjidhet sërish me një prekje, edhe kur keni filluar ta shkruani.** Po
  të shkruanit «Clau» dhe prekni sugjerimin «Claude», në telefon shtohej «Clau» - ose asgjë - në
  vend të «Claude». Fusha i ruan ende si etiketë shkronjat e shkruara kur e lini (që një etiketë e
  shkruar të mos humbet kur shtypni menjëherë «Ruaj»), por tani jo kur e lini pikërisht për të prekur
  një sugjerim: sugjerimi zë vendin e asaj që po shkruanit.

## [2.37.0] - 2026-10-13

### Shtuar
- **Kuponi fiskal: skanoni faturën, regjistrojeni te ATK dhe ruajeni si shpenzim.** Te
  **Paneli** dhe te **Transaksionet**, butoni i ri **«Kupon fiskal»** e regjistron një faturë si kuponin tuaj te ATK,
  njëlloj si aplikacioni i ATK-së: shkruani një herë numrin e telefonit me të cilin jeni regjistruar
  te ATK (ai është ID-ja juaj e qytetarit; mund ta ruani edhe te **Cilësimet**, që të merret
  gjithmonë vetë, dhe 044 123 456 pranohet njësoj si 383 44 123 456), pastaj skanoni kodin QR të faturës
  me kamerë, zgjidhni një foto të saj, ose ngjitni tekstin e kodit. Kamera e anashkalon vetë çdo kod
  tjetër në faturë (faqen e dyqanit, kartelën e besnikërisë) dhe ndalet te kuponi. Pas regjistrimit,
  ATK tregon dyqanin, datën dhe orën e faturës, totalin dhe TVSH-në - dhe **«Ruaje si shpenzim»** hap
  formularin e zakonshëm me to të plotësuara, me datën e faturës (jo të sotmen) dhe kategorinë që
  aplikacioni e ka mësuar për atë dyqan. Llogarinë e zgjidhni ju. Një kupon që e keni ruajtur njëherë
  njihet kur skanohet sërish dhe nuk ruhet dy herë.
- **Kuponi tregohet si faturë, me gjithçka që di ATK:** emrin e dyqanit pa «SH.P.K.» (dhe emrin
  zyrtar poshtë tij), NUI-në, njësinë dhe arkën, datën dhe orën, TVSH-në sipas normës, shumën pa TVSH,
  totalin dhe kur u regjistrua.
- **«Te kjo pikë»: aplikacioni e njeh dyqanin ku keni qenë.** Nën faturë del sa herë keni qenë aty
  dhe sa keni shpenzuar - p.sh. «Hera e 3-të këtu · 20,20 € në 2 vizita» - i njohur nga kuponët e
  mëparshëm të së njëjtës njësi (NUI + njësia), ose nga shpenzimet e shkruara me dorë me emrin e
  dyqanit. Shpenzimi i ri hapet me **vendndodhjen e vizitës së fundit** atje, me kategorinë dhe me
  emrin që e keni përdorur ju për atë dyqan. Vendndodhja merret vetëm nga e njëjta njësi (një zinxhir
  ka shumë dyqane me të njëjtën NUI); kur vjen vetëm sipas emrit, thuhet «kontrollojeni». Për një
  faturë të vjetër, telefoni nuk e merr vetë vendndodhjen - përndryshe shpenzimi i muajit të kaluar do
  të shënohej në shtëpi.
- Kërkon sinkronizimin me Supabase: ATK nuk u përgjigjet kërkesave nga një faqe interneti, prandaj
  thirrja kalon përmes një funksioni të vogël në projektin tuaj, **`kuponi`**. Ai nuk mban asnjë
  sekret dhe vetëm e përcjell kërkesën; hapat e instalimit (një herë, pa sekrete) janë te vetë
  dritarja, te «Si instalohet».

### Rregulluar
- Dritarja që pyet një pajisje të sapolidhur çka të bëjë me të dhënat që gjenden tashmë në projekt
  (Bashko / Merr nga projekti / Dërgo këtë pajisje) rrëzohej në hapje me «Zgjedhja is not defined»
  dhe faqja kalonte te ekrani i gabimit. Tani hapet si duhet, me të tri zgjedhjet.
- Faqja **Sinkronizimi** pyeste projektin pa pushim sa kohë qëndronte e hapur - mijëra kërkesa në
  minutë - sepse çdo leximi i gjendjes ruante një shënim të vogël, dhe ai shënim e nxiste sërish
  leximin. Tani projekti pyetet një herë kur hapet faqja dhe një herë pas çdo sinkronizimi, siç ishte
  menduar. Plani falas i Supabase-it nuk harxhohet më kot.

## [2.36.0] - 2026-10-05

### Shtuar
- **Limiti i kartelës: sa keni ende në dispozicion.** Kartela me këste mbahej si borxh që numëron
  teposhtë - sa keni paguar nga sa - edhe pse kartela s'është kredi që mbaron: banka ju jep një
  limit, çdo blerje merr prej tij dhe çdo pagesë e liron sërish. Limiti s'kishte ku të shkruhej,
  prandaj shkonte te shënimi, dhe një kartelë pa borxh nuk ruhej fare pa shkruar 0.01 si shumë. Tani
  formulari i kartelës ka **«Limiti i kartelës»**: me të, kartela mund të nisë me 0, shirit i saj
  tregon sa nga limiti është në përdorim, dhe nën të del **«Në dispozicion»** - p.sh. 854,21 € nga
  1.000 € - njëlloj si te pasqyra e bankës. Kur e shlyeni, kartela nuk shënohet «e mbyllur»: limiti
  vetëm lirohet. Edhe te «Shtesë» formulari ju thotë sa mbetet në dispozicion pas blerjes, ose me sa
  e kalon limitin.
- **Afati i pagesës çdo muaj.** Fusha e re **«Afati i pagesës çdo muaj»** (p.sh. 15, «Afati i fundit
  i pagesës» te pasqyra) e kthen kartelën në tri shifra: sa keni **në dispozicion**, sa keni **për
  të paguar** deri më 15 dhe sa ditë kanë mbetur, dhe **borxhin gjithsej**. Shuma për të paguar është
  kësti i muajit nga blerjet me këste - pra vetë shuma minimale e bankës - dhe kur afati kalon pa u
  paguar, e thotë me të kuqe. Pasi të paguhet, del pagesa e muajit tjetër me afatin e saj. Dita vlen
  edhe për kreditë dhe borxhet me këst mujor. Paneli i ballinës tregon gjithashtu sa keni në
  dispozicion dhe çka bie deri kur.

### Ndryshuar
- Te kartela, «Shuma e plotë» quhet tani «Borxhi aktual në kartelë», dhe «Afati i Fundit» quhet
  «Shlyerja e plotë deri më» - që të mos ngatërrohet me afatin e pagesës që përsëritet çdo muaj.
  Nëse keni shkruar 0.01 dhe limitin te shënimi, mjafton ta hapni kartelën, të shkruani limitin te
  fusha e vet dhe ta ktheni shumën në 0.

## [2.35.0] - 2026-10-02

### Shtuar
- **Kategori të reja për borxhet dhe për të ardhurat pa rrogë.** Kur dikush ju kthente një hua dhe
  e shtonit si hyrje në llogari, formulari kërkonte një kategori hyrjeje - dhe s'kishte asnjë që i
  përshtatej, prandaj përfundonte te «Hyrje të Tjera». Tani ka **«Borxh i Kthyer (Hua)»** (te
  Rimbursim & Kthim Parash) dhe, për anën tjetër, **«Kthim Borxhi Personal»** (te Kredi & Kamata) -
  sepse t'ia kthesh paratë një shoku nuk është kredi bankare. Shtohet edhe kategoria e re
  **«Pension & Përfitime»**, me Pension, Ndihmë Sociale, Bursë Studimi dhe Leje Lindjeje & Shtesa për
  Fëmijë, si dhe **«Para nga Diaspora»**, **«Ndihmë për Familjen»**, **«Bajrami & Festat Fetare»** dhe
  **«Gjoba & Penale»**. Kategoritë e reja shfaqen vetë edhe në aplikacionin që e keni tashmë; ato që
  i keni fshirë me qëllim nuk kthehen.
- **Borxhi e sugjeron vetë kategorinë.** Një borxh i ri merr kategorinë sipas llojit - kartela
  «Këste të Kartelës», kredia «Kësti i Kredisë», borxhi personal «Kthim Borxhi Personal», huaja e
  dhënë «Borxh i Kthyer» - kështu që pagesat e tij nuk e pyesin më çdo herë. Kur ndërroni llojin,
  kategoria shkon me të, përveç nëse e keni zgjedhur vetë.

### Ndryshuar
- **«Kartelë Krediti» dhe «Blerje me Këste» janë një lloj i vetëm.** Në Kosovë kartela e kreditit
  është vetë kartela me këste - Bonus Kartela, Star Cash, TopKartela - kështu që dy rreshta për të
  njëjtën gjë vetëm ju bënin të hamendësonit. Tani lloji quhet «Kartelë me Këste». Borxhet e
  ruajtura më parë si «Blerje me Këste» shfaqen si kartelë pa asnjë ndryshim në shuma, dhe e marrin
  llojin e ri herën tjetër që i ruani.

### Rregulluar
- Te «Hua e Dhënë», fusha «Kategoria e Parazgjedhur» ofronte vetëm kategori shpenzimesh, edhe pse
  paratë që kthehen janë hyrje - dhe pagesa pastaj e hidhte atë kategori. Tani ofron kategoritë e
  hyrjeve.

## [2.34.0] - 2026-10-02

### Shtuar
- **Kyçja me gjurmë gishti / Face ID.** Deri tani, kushdo që e merrte telefonin e zhbllokuar i
  shihte të gjitha financat - dhe kushdo që i kopjonte skedarët e shfletuesit i lexonte pa e hapur
  fare aplikacionin. Te **Cilësimet → Siguria** aplikacioni tani mund të kyçet me gjurmë gishti,
  Face ID ose Windows Hello. Nuk është vetëm një ekran sipër të dhënave: çdo transaksion, llogari,
  kategori, buxhet, foto fature dhe vetë profili **shifrohen** në pajisje, dhe çelësi hapet vetëm
  nga gjurma juaj (përmes një *passkey* me shtesën PRF). Pa të, në shfletues mbetet vetëm tekst i
  palexueshëm - edhe për dikë që i hap mjetet e zhvilluesit.
  <br />Gjithçka ndodh në pajisje: nuk ka server, dhe çelësi nuk largohet kurrë prej saj.
  <br />Kur e aktivizoni, shfaqet një herë **kodi i rikthimit** (24 shenja). Ai i hap të dhënat nëse
  gjurma nuk funksionon më - telefon i ri, pajisje e rikthyer në fabrikë - dhe me të mund ta
  regjistroni gjurmën sërish ose ta çaktivizoni kyçjen. Pa gjurmën dhe pa kodin, të dhënat nuk i
  rikthen dot askush, prandaj aktivizimi nuk nis pa konfirmuar që e keni ruajtur. Mund të krijoni
  një kod të ri kurdo (i vjetri pushon së punuari).
  <br />Aplikacioni kyçet vetë kur qëndron në sfond më shumë se koha që zgjidhni (1 minutë deri 1
  orë), ose menjëherë me **«Kyç tani»**.
  <br />Nëse jeni të lidhur me Supabase, edhe sesioni i ruajtur shifrohet me të njëjtin çelës, që
  askush të mos e marrë kopjen në re përmes kësaj pajisjeje. Kopja te projekti juaj Supabase dhe
  kopjet që i eksportoni vetë (ZIP, JSON, Excel) mbeten si ishin.

## [2.33.0] - 2026-10-02

### Shtuar
- **Këstet te borxhet.** Një kartelë me këste (si një kartelë bonus) e ndan çdo blerje në numrin e
  vet të muajve, kështu që shuma që ju bie çdo muaj ndryshon sa herë nis ose mbaron një blerje -
  dhe faqja deri tani dinte vetëm sa ka mbetur gjithsej. Tani, te kartela, çdo «Shtesë» ka fushën
  **«Në sa këste»**, dhe edhe shuma fillestare mund ta ketë të vetën.
  Nën borxh del **kësti i këtij muaji** (shuma e të gjitha blerjeve që janë ende duke u paguar),
  sa është paguar prej tij këtë muaj, sa bie muajin tjetër dhe kur bie kësti i fundit, me secilën
  blerje veç e veç - p.sh. «Airfryer 7,90 € (2/6)». Kësti i parë llogaritet muajin pas blerjes, si
  në pasqyrën e bankës, dhe muajt numërohen në kalendar: një muaj i papaguar nuk e shtyn orarin, e
  rrit borxhin.
- **Kësti mujor për kreditë.** Te kreditë, borxhet personale dhe huatë e dhëna shkruhet një shumë e
  vetme në muaj. Faqja tregon a është paguar kësti i këtij muaji dhe kur mbyllet borxhi me atë këst -
  me kamatën e llogaritur, nëse borxhi ka normë, dhe me paralajmërim kur kësti nuk e mbulon as
  kamatën.
- Te pagesa, butoni i shpejtë **«Kësti i muajit»** e mbush vlerën me atë që ka mbetur pa u paguar këtë
  muaj, dhe karta «Ritmi Mujor» sipër faqes tregon sa bëjnë gjithsej këstet e muajit.

### Rregulluar
- Te një borxh pa normë kamate, ritmi i shlyerjes shkruante herë pas here «Nga to, rreth 35 € janë
  kamatë». Nuk ishte kamatë: pagesa e fundit është vetëm sa ka mbetur, dhe «muaj × mesatare» e
  kalonte borxhin për një mbetje rrumbullakimi. Pa normë, kamata tani është zero.

## [2.32.0] - 2026-10-01

Integrimi i plotë me Supabase Hub, konfigurimi 1-klik përmes parametrave të linkut dhe përmirësimi i përputhshmërisë së temave.

### Shtuar
- **Konfigurimi 1-klik me link:** Mundëson bartjen automatike të Project URL dhe Çelësit në parametra të koduar, duke e lidhur pajisjen menjëherë vetëm me email dhe fjalëkalim.

### Ndryshuar
- **Përputhshmëria e temave:** Stilet e njoftimeve (.alert-success) dhe butonave të Supabase Hub janë përshtatur plotësisht me temën e errët dhe të çelët.

## [2.31.0] - 2026-09-30

### Shtuar
- **Udhëtimet me një prekje.** Faqja arrihej vetëm nga menyja. Tani ka kartën e vet te lidhjet e
  shpejta në Panel, dhe - nëse aplikacionin e keni në ekranin kryesor të telefonit - del edhe kur e
  mbani të shtypur ikonën, pranë «Shto transaksion». Karta e udhëtimit në vazhdim në Panel mbetet si
  ishte: shfaqet vetë gjatë udhëtimit dhe pak ditë para nisjes.

### Ndryshuar
- **Listat në telefon: karta në vend të tabelës, pa rrëshqitje anash.** Tabela e transaksioneve ka
  dhjetë kolona; në telefon hynin vetëm tri të parat, kështu që vlera - arsyeja pse hapet lista - dhe
  butonat mbeteshin djathtas, pas një rrëshqitjeje anash për çdo rresht. Tani në ekran të ngushtë
  çdo rresht është një kartë me dy rreshta: emri dhe vlera sipër, kategoria, llogaria dhe etiketat
  poshtë. Transaksionet grupohen sipas ditës («Sot», «Dje», «E hënë, 28 Shtator»), pra data nuk
  përsëritet në çdo rresht. Një prekje mbi kartë hap pjesën tjetër - lloji, vendi, faturat - dhe
  butonat, më të mëdhenj se më parë që të kapen me gisht. Shenja «Mujor» mbetet e dukshme pa e hapur.
  E njëjta pamje vlen për Buxhetet, Kategoritë, Llogaritë, Qëllimet, Borxhet, Planet dhe Pagesat e
  Përsëritura; në kompjuter tabela mbetet si ishte.
- **Filtrat nuk zënë më gjysmë ekrani.** Në telefon mbetet i dukshëm vetëm kërkimi; data, periudha,
  numri i rreshtave dhe renditja janë pas butonit «Filtrat», që tregon sa filtra janë ndezur. Edhe
  filtrat e faqes së transaksioneve (kategoria, llogaria, vlera) palosen pas një butoni, me numrin e
  tyre dhe «Pastro» pranë - kështu një filtër që erdhi me një lidhje (p.sh. nga një udhëtim) nuk
  fshihet pa u vënë re. Kategoritë e llojit (Hyrje, Shpenzim, Transfer) janë një rresht që rrëshqet.
- **Faqet më të shkurtra në telefon.** Tabela përmbledhëse në fund të Buxheteve, Borxheve,
  Qëllimeve, Llogarive, Planeve dhe Pagesave të Përsëritura përsëriste rresht për rresht kartat e
  sipërme; në telefon tani qëndron e palosur - titulli dhe «Eksporto» mbeten, «Shfaq listën» e hap.
  Fundi i çdo faqeje mban logon, fjalinë për privatësinë dhe një rresht me versionin; lidhjet që
  përsërisnin menynë ☰ janë hequr që andej. «Veprimet e Shpejta» në Panel janë tri për rresht, ikona
  mbi emër, si në një telefon - nga shtatë rreshta në pesë më të ulët.
- **Kategori pa Buxhet: më të rëndësishmet të parat.** Kategoritë ku keni shpenzuar këtë muaj pa
  buxhet dalin të parat, sipas shumës, pastaj të tjerat sipas alfabetit. Në telefon shihen tetë të
  parat dhe «+N të tjera» për pjesën tjetër - më parë ishin rreth tridhjetë çipa, gjysmë ekrani.
- **Cilësimet pa mure teksti.** Shpjegimet e gjata (monedha, limiti ditor, muaji i pagesës,
  njoftimet, fotot, pamja, të dhënat, raportet, instalimi, një llogari) në telefon tregojnë rreshtin
  e parë dhe hapen me një prekje, si te formularët. Paralajmërimi te «Zona e Rrezikut» mbetet i plotë.

### Rregulluar
- **Udhëtimet nuk shfaqeshin në telefon.** Faqja *Udhëtimet* tregonte vetëm titullin dhe butonin
  «Udhëtim i Ri», edhe pse udhëtimet ishin ruajtur. Lista e tyre përdorte pa dashje të njëjtin emër
  stili si lista e *Udhëzuesit*, e cila në ekran të ngushtë mblidhet derisa ta hapni - kështu që
  mblidhej edhe lista e udhëtimeve, pa asnjë çelës për ta hapur. Tani ka stilin e vet dhe udhëtimet
  duken kudo. Asgjë nuk ishte humbur: të dhënat ishin aty gjatë gjithë kohës.

## [2.30.0] - 2026-09-29

### Shtuar
- **Kategoritë e pushimeve: 10 nënkategori të reja te Udhëtime.** *Udhëtime* ishte ndarë për
  udhëtimin që rezervohet — bileta, hoteli, makina me qira — dhe ndalej aty, pikërisht ku fillon një
  javë në det. Faturat që vijnë pasi arrini nuk kishin ku të shkonin: shezlongu e çadra çdo mëngjes,
  kafeja në shëtitore, rezervuari i mbushur rrugës dhe pagesa te tuneli, taksia pas darkës, trageti,
  roamingu. Të shënuara te rreshtat e përditshëm (*Kafe*, *Benzinë*, *Taksi*) bënin dy dëme
  njëherësh: pushimet nuk mblidheshin kurrë në një shifër, dhe muaji kur ranë dukej sikur i kishte
  prishur buxhetet e zakonshme të kafesë e karburantit. Tani *Udhëtime* ka edhe:

  - *Plazh & Pishinë* — shezlong, çadër, pishinë, aquapark.
  - *Kafe, Pije & Dalje* — kafeja, pijet dhe mbrëmjet jashtë, ndarë nga ushqimi.
  - *Karburant për Rrugë* dhe *Autostradë & Parkim* — rruga me veturë, tunelet e pagesat rrugore
    dhe parkimi atje ku rrini.
  - *Taksi & Transport Lokal* dhe *Traget & Varkë*.
  - *Vizë & Dokumente*, *Roaming & Internet*, *Këmbim Valutor & Tarifa* dhe *Bagazh & Valixhe*.

  Dalin vetë herën e parë që hapet aplikacioni, pa prekur asgjë nga ç'keni: një kategori që e keni
  riemërtuar mbetet me emrin tuaj, një që e keni fshirë nuk kthehet, dhe nëse e keni fshirë vetë
  *Udhëtime*, nënkategoritë e reja nuk ju dalin si kategori kryesore. Sigurimi i udhëtimit mbetet te
  *Sigurime*, krah policave të tjera. Sa kushtoi një udhëtim i caktuar e thotë tani faqja e re
  **Udhëtimet**, më poshtë.
- **Udhëtimet.** Një faqe e re te *Planifikimi*: udhëtimi ka emër, data, një etiketë dhe - nëse doni -
  monedhën e vendit dhe një buxhet. **Gjatë ditëve të tij çdo shpenzim i ri hapet vetë me etiketën e
  udhëtimit** dhe, kur e keni zgjedhur, në lekë apo në monedhën tjetër me kursin tuaj, pra kafeja e
  pestë e ditës nuk kërkon që të kujtoheni për asgjë. Nën etiketat shkruhet se u vunë vetë, dhe «Nuk i
  përket» i heq për atë transaksion. Hyrjet dhe transferet nuk etiketohen vetë: rroga që bie më 1 të
  muajit gjatë pushimeve nuk është pjesë e tyre.
  <br />Gjatë udhëtimit **paneli ka një kartë të vetën**: kostoja deri tani, sa u shpenzua sot, sa
  mbetet nga buxheti dhe sa mund të shpenzoni në ditë deri në kthim. Faqja e udhëtimit e ndan koston
  **dita pas dite** dhe **sipas nënkategorive** (Plazh, Kafe, Karburant për rrugë - jo thjesht
  «Udhëtime»), dhe biletat e blera muaj më parë i mban te «Para nisjes», që mesatarja ditore të mos
  fryhet prej tyre. Kostoja është shpenzimet minus hyrjet me të njëjtën etiketë - një kthim parash apo
  pjesa që ju ktheu një shok.
  <br />**U kthyet dhe s'keni etiketuar asgjë?** Krijoni udhëtimin me datat e tij: faqja tregon sa
  shpenzime të atyre ditëve nuk e kanë etiketën dhe «Shiko dhe etiketo» ju lë t'i zgjidhni. Pagesat e
  përsëritura (qiraja, abonimet) nuk zgjidhen vetë, sepse do të ishin paguar edhe pa udhëtim. Një
  etiketë që e keni përdorur më parë (p.sh. «pushime2026») mund të zgjidhet për udhëtimin, dhe ai i
  mbledh menjëherë të gjitha.
  <br />Udhëtimi nuk prek asnjë bilanc - ai vetëm lexon transaksionet me etiketën e tij - dhe
  sinkronizohet, hyn në kopjet ZIP/JSON dhe kalon me QR si çdo gjë tjetër.
- **Një faturë, disa kategori.** Nën kategorinë e formularit ka tani «Ndaje në disa kategori»: fatura e
  marketit prej 50 € bëhet 38 € *Market* dhe 12 € *Higjienë*. Çdo pjesë merr kategorinë dhe vlerën e
  vet, kategoria sipër merr atë që mbetet, dhe totali mbetet gjithmonë ai i faturës - në centë, edhe
  kur fatura është në monedhë tjetër. Ruhen si transaksione të zakonshme me të njëjtën datë, llogari,
  përshkrim dhe etiketa, prandaj buxhetet, statistikat dhe raportet i numërojnë secilën te kategoria e
  saj pa ditur fare që ishin një faturë. Kur hapni njërën prej tyre, formulari e thotë se është pjesë e
  një fature të ndarë.
- **Faqja Raportet.** Të katër raportet - java, muaji, tremujori, viti - hapen tani brenda
  aplikacionit, për çdo periudhë, **pa asnjë konfigurim**. Deri tani një raport shihej vetëm kur vinte
  me email, pra pas një projekti Supabase, një funksioni dhe një çelësi Resend - dhe shumica nuk e
  kishin parë kurrë. Por raporti ndërtohej gjithmonë në pajisjen tuaj; tani i njëjti raport shfaqet
  këtu, me shigjeta për periudhën e mëparshme e tjetrën, dhe shkarkohet si PDF, printohet ose -
  kur keni lidhur projektin - dërgohet me email. Te *Më Shumë*, pranë Statistikave.

### Ndryshuar
- **Raportet kanë udhëtimet.** Çdo raport, me email apo në faqe, tregon udhëtimet që ranë në periudhë:
  koston e të gjithë udhëtimit (edhe biletën e blerë muajin më parë), sa në ditë atje, ku shkoi më
  shumë dhe buxhetin kur ka.
- **Raportet me Email te Cilësimet.** Secili lloj e tregon gjendjen e vet në rreshtin e vet - u
  dërgua, nuk u dërgua dhe pse, ose pret - në vend të një liste të veçantë poshtë kartës. Pranë «Dërgo
  tani» ka edhe **«Shiko»**, që e hap raportin te faqja e re para se ta dërgoni.
- **Raportet dhe pasqyra PDF ndërtohen shumë më shpejt.** Emri i kategorisë së çdo rreshti kërkohej
  duke ndërtuar nga e para listën e të gjitha kategorive (232 sipas parazgjedhjes), dhe numri i këstit
  duke kaluar tërë librin për çdo këst. Tani të dyja lexohen nga një tregues i gatshëm: në një libër me
  8.000 transaksione raporti vjetor bie nga ~98 ms në ~21 ms dhe pasqyra e gjithë historisë nga ~247 ms
  në ~15 ms. Shifrat nuk ndryshuan.
- **«Çka ka të re» hapet më lehtë.** Faqja mbante brenda gjithë historinë e versioneve (~95 kB) për të
  treguar tetë të fundit; tani i ka vetëm ato, dhe versionet e vjetra ngarkohen kur i kërkoni. Punon
  njësoj edhe pa internet.
- **Emailet e raporteve thonë më shumë në krye.** Nën secilën nga tri shifrat e para shkruhet tani
  krahasimi me periudhën e kaluar - «+57% ndaj korrikut» nën Shpenzime, me të kuqe kur shpenzimet
  rriten e me të gjelbër kur bien - dhe nën Bilancin sa ndryshoi gjatë periudhës. Krahasimi ishte
  vetëm në fjalinë e fundit të emailit, pikërisht aty ku lexohet më pak.
- **Kursimi ka seksionin e vet, me objektivin tuaj.** Kur keni vendosur një objektiv kursimi te
  Cilësimet, raporti e mat periudhën ndaj tij: «Objektivi 20% (290,00 €) u arrit», ose sa mungoi.
- **Pasqyra PDF që vjen me email është 12 herë më e vogël.** Një muaj me dy faqe zinte ~840 kB -
  mbi 1 MB si bashkëngjitje - sepse shkronjat dhe çdo rresht i tabelave ruheshin pa u ngjeshur. Tani
  zë ~70 kB dhe duket njësoj; e njëjta vlen për PDF-të e tabelave dhe për pasqyrën që shkarkoni.
- **Shumat në PDF shkruhen si kudo tjetër**: «1.854,32 €» në vend të «1854.32 €», që pasqyra të
  lexohet njësoj si emaili me të cilin vjen.

- **Versioni i ri vihet re më shpejt, dhe nuk vjen më pa fjalë.** Aplikacioni pyet për version të ri
  sa herë ktheheni te ai (edhe kur e hapni nga sfondi në telefon), jo vetëm një herë në orë. Dhe kur
  shfletuesi kalon vetë te versioni i ri - ndodh kur mbyllen të gjitha dritaret pa shtypur
  «Përditëso tani» - hapja e radhës tregon një herë **«Çka ka të re te vX»**, me çdo version që
  kaloi që nga ai që kishte kjo pajisje. Njësoj si te bridzh-online.

### Rregulluar
- **Pasqyra e javës dhe e tremujorit kanë emrin e tyre.** PDF-ja e bashkëngjitur te raporti javor apo
  tremujor - dhe ajo e një muaji ende në vazhdim - titullohej «Pasqyra e periudhës», sepse nga datat
  vetëm një muaj i plotë apo një vit njihen me emër. Tani titullohet si emaili: «Pasqyra e javës 10-16
  gusht 2026». Një muaj i kërkuar me dorë para se të mbarojë ndalet te dita e sotme, si emaili.
- **Shiritat bosh vizatohen bosh.** Në email, një shirit pa asgjë për të mbushur - një normë kursimi
  negative, një qëllim ku s'u fut asgjë, një borxh ku s'u pagua asgjë - dilte gjysmë i mbushur, sepse
  tabela e emailit i ndante hapësirën përgjysmë. Tani del bosh, dhe shifra pranë tij e thotë.
- **«Sa mbeti nga çfarë hyri»** nuk duket më si rreshti i fundit i etiketave apo i udhëtimeve: ka
  titullin e vet.
- **Një udhëtim që mbaron bashkë me javën** nuk quhet më «ende në vazhdim» te raporti i asaj jave.

## [2.29.0] - 2026-09-26

### Shtuar
- **Vendndodhja merret vetë, dhe emrat e vendeve kujtohen më mirë.** Te faqja **Vendet** ka tani një
  çelës të ri, **«Merre vendndodhjen vetë te çdo transaksion i ri»**: sapo hapet formulari i një
  transaksioni të ri, pika merret një herë — kurrë në sfond dhe kurrë kur ndryshoni një transaksion
  të vjetër. Nëse jeni pranë një vendi që ia keni vënë emrin një herë, emri plotësohet vetë, dhe
  poshtë shkruhet «Emri u mor nga vizitat e mëparshme këtu», që të dihet nga erdhi. Kur telefoni e
  vendos pikën pak më larg (brenda ndërtesës, p.sh.), rrezja zgjerohet sipas saktësisë së leximit,
  dhe vendet e tjera me emër përreth (deri në 400 m) dalin si butona me largësinë — «Besa Një
  Sh.P.K. · 178 m» — që zgjidhen me një prekje. Kështu një emër shkruhet vetëm herën e parë.

### Rregulluar
- **Data rri në të njëjtën lartësi me vlerën** te formulari i transaksionit, në vend që të dukej më
  e shkurtër krah saj.

## [2.28.2] - 2026-09-26

### Rregulluar
- **Hapësirat në telefon, faqe për faqe.** Disa lista i kishin shumat ngjitur me skajin e kartës:
  «Çfarë të paguhet e para» te Borxhet dhe listat te faqja e një grupi. Tani kanë hapësirën e kartave
  të tjera. Titulli i seksionit pas kartave të numrave nuk ngjitet më me to, në asnjë faqe. Te
  kartat me butona — borxhet, qëllimet, buxhetet, pagesat, planet, vendet — butonat zbresin në
  rreshtin e tyre në telefon, që emri të shihet i plotë në vend që të prehej pas dhjetë
  shkronjash. Tabela në fund të faqes rri tani në të njëjtën vijë me gjithçka sipër saj. Në
  kompjuter nuk ndryshon asgjë përveç hapësirave të listave.

## [2.28.1] - 2026-09-26

### Rregulluar
- **Numëruesi «Sa Mund të Shpenzoj Sot» mbetet në ekran edhe kur objektivi i kursimit është kaluar.**
  Në 2.28.0, një muaj që e kishte kaluar objektivin e kthente kartën në një paragraf të gjatë, pa
  shifrën që shikohet çdo ditë. Tani shifra mbetet — 0,00 € kufi ditor, me sa keni shpenzuar sot
  përballë tij dhe me shiritin — dhe shpjegimi rri poshtë saj. Poshtë, te ndarja, shihen edhe dy
  rreshta të rinj sa herë keni objektiv: **sa mbetet sipas objektivit** këtë muaj (në minus kur është
  kaluar) dhe **sa do të lejonte bilanci në ditë** — dy shifrat nga të cilat kufiri merr më të ulëtën.
  Llogaritja nuk ndryshoi.

## [2.28.0] - 2026-09-26

### Shtuar
- **Faqja «Çka ka të re».** Historia e versioneve brenda aplikacionit — te *Më Shumë*, ose duke
  shtypur numrin e versionit te fundi i faqes (që më parë hapte vetëm një dritare me pesë versionet e
  fundit). Punon edhe pa internet, sepse lista është pjesë e vetë versionit që keni; çdo zë shfaq
  vetëm titullin e vet dhe hapet me një prekje, që të mos lexohet si mur teksti në telefon.

### Rregulluar
- **«Sa mund të shpenzoj sot» nuk ju fton më të shpenzoni kur muaji është në minus.** Shifra dilte
  vetëm nga bilanci që keni: 547 € të mbetura nga muajt e kaluar, ndarë në pesë ditë, jepnin 109 € në
  ditë — në një muaj që kishte shpenzuar tashmë 330 € më shumë se sa kishte fituar, me objektivin e
  kursimit 30% që ishte vendosur pikërisht për këtë. Tani, kur keni një objektiv kursimi, ai është
  kufiri i dytë: sa mund të shpenzojë ende muaji (të ardhurat e tij minus shpenzimet dhe detyrimet,
  minus pjesa e objektivit) dhe fiton më i ulëti prej të dyve. Të ardhurat janë **Të Ardhurat Mujore
  të Planifikuara** nga Cilësimet — ose ato që kanë hyrë vërtet bashkë me hyrjet e përsëritura që
  priten, kur janë më shumë — pra muaji ka buxhet që ditën e parë, para se të vijë rroga. Te
  Cilësimet, nën objektivin, shihet tani edhe si shumë: «= 541,95 € në muaj nga 1.806,50 €».
  <br />Kur objektivi është ai që vendos, karta e thotë hapur — dhe kur muaji e ka kaluar tashmë, ajo
  nuk tregon 0 € pa shpjegim, por sa ka shpenzuar mbi objektiv dhe se çdo shpenzim tani vjen nga
  kursimet. Pa objektiv kursimi gjithçka mbetet si më parë, dhe një limit fiks nga Cilësimet ka ende
  fjalën e fundit.
- **Formulari i transaksionit në telefon.** Hapet në tërë ekranin, me butonin «Ruaj» gjithmonë
  poshtë në vend që të fshihej në fund të rrëshqitjes. Vlera me datën dhe llogaria me kategorinë rrinë
  krah për krah, shpjegimet nën fusha palosen në një rresht (një prekje i hap), etiketat e përdorura
  më parë rrëshqasin në një rresht të vetëm dhe butonat e fotove janë më të vegjël. Asnjë fushë nuk u
  hoq; në kompjuter formulari mbetet si ishte.

## [2.27.0] - 2026-09-25

### Shtuar
- **Grupet: shpenzime të përbashkëta, si Splitwise, që përfundojnë te Borxhet.** Një udhëtim, një
  banesë e përbashkët, një darkë me shokët: deri tani çdo gjë e tillë shënohej si hua e dhënë me dorë,
  person për person, pas llogaritjeve në letër. Faqja e re **Grupet** (te *Financat*) mban personat,
  çdo faturë, kush e pagoi dhe si ndahet — në mënyrë të barabartë, me pjesë (2 : 1 : 1) ose me shuma
  të sakta, me centët e tepërt të ndarë që shuma të dalë gjithmonë e plotë. Për secilin person faqja
  thotë sa ju ka borxh ose sa i keni ju; borxhet e kundërta me të njëjtin njeri anulohen vetë.
  <br />**«Kalo te Borxhet»** e shndërron këtë në shënime te faqja Borxhet: një *Hua e Dhënë* për kë
  ju ka borxh, një *Borxh Personal* për kë i keni. Me qëllim nuk bëhet vetvetiu pas çdo fature: një
  faturë e ndryshuar më vonë do t'i rishkruante shënimet që janë paguar tashmë përgjysmë. Kalon vetëm
  diferenca që nga hera e fundit, si rresht i ri te i njëjti shënim, dhe kur drejtimi kthehet së pari
  zbret shënimin e kundërt. Kthimet regjistrohen pastaj si çdo kthim tjetër, me ose pa llogari.
  <br />Fatura që e paguani ju regjistrohet, nëse e doni, si shpenzim në llogari — me gjithë shumën,
  sepse aq doli nga llogaria; pjesët e të tjerëve kthehen si hyrje kur t'jua kthejnë. Fatura që e
  paguan dikush tjetër nuk prek asgjë derisa t'ia ktheni. Borxhet mes të tjerëve, pa ju, përmblidhen
  në sa më pak pagesa dhe shënohen si të shlyera vetëm te grupi. Grupi është vetëm te ju — shokët nuk
  e shohin, sepse nuk ka server që t'jua tregojë.
- **Vendndodhja e transaksionit, dhe faqja Vendet.** Te formulari i transaksionit, «Ruaj
  vendndodhjen aktuale» e ruan pikën ku jeni — vetëm kur e shtypni, kurrë në sfond. Emrin e vendit e
  shkruani ju (p.sh. *Pizzeria Napoli*), dhe vizita e radhës brenda rreth 120 metrave e merr vetë.
  Transaksionet kanë kolonën **Vendi**, që hap Google Maps në atë pikë. Faqja e re **Vendet** (te *Më
  Shumë*) i bashkon pikat afër njëra-tjetrës në vende, me sa keni shpenzuar dhe sa herë keni qenë në
  secilin; aty riemërtohen — emri shkon te çdo vizitë, edhe te të vjetrat pa emër — ose hiqen.
  <br />Aplikacioni nuk ngarkon asnjë hartë dhe nuk kërkon adresa askund: një hartë ose një emër
  adrese i marrë automatikisht do të kërkonte serverin e dikujt tjetër, pra vendndodhja juaj do të
  dilte nga shfletuesi në çdo hapje dhe faqja nuk do të punonte pa internet. Lidhja e hartës hapet
  vetëm kur e prekni ju.
  <br />Me sinkronizimin e lidhur vendndodhja udhëton si çdo fushë tjetër, përveç nëse ndizni **«Mos i
  dërgo vendndodhjet në cloud»** te faqja Vendet: atëherë transaksionet shkojnë te projekti juaj pa
  pikën, dhe secila pajisje i mban pikat që i ka shënuar vetë — edhe kur një pajisje tjetër e ndryshon
  të njëjtin transaksion. Asnjë funksion i bilancit nuk e lexon as grupin as vendndodhjen.

- **Një version i ri nuk instalohet më vetë — së pari tregon çka ndryshon.** Deri tani aplikacioni
  kalonte në versionin e ri sapo e shkarkonte, në mes të punës dhe pa thënë asgjë; numri te fundi i
  faqes ndryshonte dhe kaq. Tani versioni i ri shkarkohet në sfond dhe **pret**: del një dritare me
  shënimet e çdo versioni që keni kaluar (të marra nga ky histori), dhe instalohet vetëm kur shtypni
  **«Përditëso tani»**. «Më vonë» e mbyll dritaren dhe lë një buton të vogël në qoshe; hapja e radhës
  e pyet sërish. Një aplikacion i lënë hapur për ditë kontrollon vetë një herë në orë. Të dhënat nuk
  preken nga përditësimi — ato rrinë në shfletues, jo në aplikacion.
  <br />Edhe numri i versionit te fundi i faqes hapet tani: **«Çka ka të re»** tregon pesë versionet e
  fundit.

### Ndryshuar
- Pajisjet që kanë një version më të vjetër se ky e marrin këtë një herë në mënyrën e vjetër — pasi
  të mbyllen të gjitha dritaret e aplikacionit — sepse ato ende nuk e njohin dritaren e re. Nga ky
  version e tutje, çdo përditësim pyet.
- Baza lokale kalon në versionin 6 me stor-in e ri `grupet`, i cili sinkronizohet, hyn në kopjet
  JSON/ZIP dhe numërohet te faqja e të dhënave. Tabela në projektin tuaj Supabase nuk ndryshon.

## [2.26.1] - 2026-09-19

### Rregulluar
- **Linku i konfirmimit kthehet këtu edhe kur projektin e ndani me një aplikacion tjetër.**
  Regjistrimi e lë GoTrue-në ta dërgojë njeriun te **Site URL** i projektit, dhe ajo është një e
  vetme për tërë projektin: nëse atje rri adresa e një aplikacioni tjetër tuajin, linku i
  konfirmimit e çonte njeriun atje. Llogaria mbetej e pakonfirmuar, dhe asgjë në ekran nuk e thoshte
  pse. Tani regjistrimi e kërkon adresën e vet me emër (`redirect_to`), të cilën Supabase e nderon
  kur ajo rri te lista **Redirect URLs** e projektit dhe e shpërfill në heshtje kur nuk rri — pra në
  rastin më të keq nuk ndryshon asgjë. Llogaritë e krijuara deri tani nuk preken; llogaritja e
  pikëve, e buxheteve dhe e gjithçkaje tjetër rri fjalë për fjalë ashtu si ishte.

### Ndryshuar
- **Faqja e sinkronizimit e thotë se një projekt mjafton për disa aplikacione.** FinanCare i shkruan
  rreshtat e vet vetëm te `financare_records`, prandaj aplikacionet e tjera që sinkronizojnë kështu
  rrinë krah tij pa u prekur — e njëjta llogari, i njëjti rregull sigurie, tabela e vet secili. Kjo
  rrinte e vërtetë edhe më parë, por askund e shkruar: kush hapte skriptin SQL nuk e dinte se çka do
  t'i bënte një baze që e përdorte tashmë për diçka tjetër. Hapi 1 dhe udhëzimi i faqes e thonë tani,
  bashkë me këshillën për Site URL-në dhe Redirect URLs. Shkruar edhe te README.

## [2.26.0] - 2026-09-12

### Shtuar
- **Ndarja e imët e kategorive: 81 nënkategori të reja.** Pasi lista u nda një herë, e njëjta ankesë
  u kthye një nivel më poshtë: *Riparime & Mirëmbajtje* përgjigjej njësoj për hidraulikun, bojaxhiun
  dhe një trapan të blerë një herë, dhe një kategori që përgjigjet për tri zanate nuk të thotë asgjë
  kur rritet. Tani nënkategoritë janë 183 te 39 kategori kryesore, dhe 34 familje u zgjeruan:

  - **Ushqim & Pije** merr *Bulmet & Vezë*, *Ëmbëlsira & Snacks*, *Të Ngrira & Konserva*.
  - **Riparime** ndahet në *Hidraulik*, *Elektricist*, *Bojë & Rinovim*, *Vegla & Materiale*.
  - **Teknologji** merr *Aksesorë & Kabllo*, *Foto & Video*, *Audio & Kufje*, *Konsola & Gaming*.
  - **Transport** merr *Biçikletë & Trotinet*, *Larje Makine*, *Regjistrim & Kontroll Teknik*.
  - **Shëndetësi** merr *Operacione & Spital*, *Terapi & Fizioterapi*, *Psikolog & Këshillim*.
  - Dhe po ashtu Blerje Shtëpiake, Fatura, Telefon, Argëtim, Veshje, Edukim, Udhëtime, Sport,
    Dhurata, Kredi, Higjienë, Barna, Fëmijët, Kafshët, Abonime, Bukuri, Sigurime, Taksa, Qira -
    bashkë me hyrjet: Rroga, Bonus, Punë e Lirë, Investime, Qira e Marrë, Dhurata të Marra dhe
    Rimbursim.

  **Dy kategori që ishin lënë me qëllim të pandara, tani ndahen.** *Karburant* mbahej e tërë sepse
  «karburanti është një lloj blerjeje sido që shkruhet»; kjo nuk qëndron më - një depozitë benzinë,
  një bombol gaz dhe një rikarikim elektrik janë tri çmime që lëvizin në tri drejtime, dhe pikërisht
  kjo rreshtë duhet të përgjigjet kur ndërrohet vetura. U nda në *Benzinë*, *Naftë*, *Gaz (LPG)* dhe
  *Rikarikim Elektrik*. *Shitje (dorë e dytë)* mori *Pajisje & Teknologji*, *Rroba & Aksesorë*,
  *Mobilje & Shtëpiake* dhe *Automjet*, sepse aty çfarë u shit është vetë informacioni.

  Të pandara mbeten vetëm ato ku ndarja nuk përgjigjet asgjë: *Këste të Kartelës*, *Shpenzime të
  Tjera*, *Hyrje të Tjera* dhe dy rreshtat e *Barazimit*. Lista mbetet **një nivel e thellë** si
  më parë - një i tretë nuk shton përgjigje, vetëm punë arkivimi - dhe kategoria kryesore mbetet e
  zgjedhshme si më parë: te zgjedhësi ajo del si «... (në përgjithësi)» mbi fëmijët e vet, pra kush
  nuk e do detajin nuk e prek fare.

- **186 ikona te zgjedhësi.** Ndarja e imët kërkoi shenja të reja - një familje ka kuptim të ndahet
  vetëm nëse rreshtat e saj dallohen me një shikim. U shtuan rreth 45 (termometër, prizë, karikim,
  trapan, bojë, vezë, biskotë, tableta, zare, kitarë, gjuhë, bizhuteri, tren, anije...), dhe asnjë
  familje e parazgjedhur nuk ka dy rreshta me të njëjtën ikonë. Emrat e vjetër mbeten të gjithë:
  një ikonë e ruajtur në bazën e dikujt vizatohet si gjithmonë.

### Ndryshuar
- **Ngrohja te faturat merr termometrin**, sepse flaka i takon më shumë rreshtit të ri «Gaz i
  Gatimit» krahas saj.

## [2.25.0] - 2026-09-12

### Shtuar
- **Kamata e një borxhi, dhe çka do të thotë ajo.** Te formulari i borxhit u shtua fusha **Norma
  Vjetore e Kamatës** - shkruhet si në kontratë (18 për 18%). Deri tani norma mund të shkruhej vetëm
  si tekst te shënimi, ku asnjë llogaritje nuk e shihte dot; tani e sheh gjithçka.

  Me të, rreshti i ritmit nën borxh e ndan pagesën në dysh: sa prej saj e zbret vërtet borxhin dhe
  sa shkon te kamata («Nga to, rreth 200,00 € janë kamatë»). Dhe thotë rastin që përndryshe nuk
  duket me sy - kur pagesa mujore është më e vogël se kamata e muajit, borxhi nuk po zvogëlohet
  fare, sado gjatë të paguhet. Parashikimi i mbylljes llogaritet si te banka, me kamatën që i
  shtohet asaj që mbetet, prandaj një borxh me normë del më i gjatë se i njëjti borxh pa të - siç
  është në të vërtetë. Pa normë të shënuar, gjithçka mbetet saktësisht si më parë.

- **Sa duhet paguar që afati të mbahet.** Rreshti i ritmit e ngrinte problemin («Afati i 31/12/2026
  nuk arrihet») dhe ndalej aty. Tani e mbaron fjalinë: *«Afati i 31/12/2026 kërkon 233,50 € në
  muaj»* - kësti i vërtetë, me kamatë kur ka, dhe pjesëtim i thjeshtë kur s'ka. Një borxh me normë
  por ende pa asnjë pagesë e ka rreshtin e vet: sa kushton çdo muaj që rri ashtu.

- **«Çfarë të paguhet e para».** Kur ka më shumë se një borxh të hapur, sipër tyre del radha, me dy
  mënyra renditjeje: **kamata më e lartë e para** (kushton më pak gjithsej, sepse ndal të shtrenjtin
  të rritet) ose **shuma më e vogël e para** (mbyll një borxh më shpejt, dhe një borxh më pak është
  një pagesë më pak për të mbajtur mend). Të dyja janë përgjigje të sakta për pyetje të ndryshme,
  prandaj zgjidhet, nuk vendoset. Nën titull shkruhet edhe sa kushton gjithë grupi vetëm për të
  qëndruar në vend - shuma e kamatave mujore. Huatë e dhëna, borxhet e mbyllura dhe të arkivuarat
  nuk hyjnë në radhë: ato nuk janë diçka që paguhet.

- **Tema ndjek pajisjen.** Te Cilësimet → Pamja ka tri zgjedhje tani: *Sipas pajisjes*, *E errët*,
  *E bardhë*. E para është parazgjedhja e re, dhe ishte mungesa më e vjetër e temës së bardhë: deri
  tani aplikacioni hapej i errët edhe në një telefon të vendosur në të bardhë, dhe rrinte ashtu
  derisa dikush gjente butonin. Tani ndiqet ajo që kërkon vetë pajisja, edhe kur ajo ndërron vetë
  në mbrëmje me tabin hapur. Kush e ka zgjedhur temën me dorë e ka po atë zgjedhje si më parë.

- **Raportet që presin shihen tani.** Kartela e raporteve dinte të thoshte «u dërgua» dhe «nuk u
  dërgua», por jo gjendjen e tretë e më të shpeshtën: periudha mbylli, asgjë nuk dështoi, dhe emaili
  thjesht pret. Ajo gjendje ishte e padukshme, prandaj një raport i vonuar dukej si i humbur. Tani
  del një rresht i vetin: cili raport pret, pse nuk ka orar që e nis vetë, dhe ku shtypet për ta
  nisur menjëherë.

- **Kamata dhe ritmi edhe te raporti mujor.** Seksioni i borxheve te emaili tregonte sa është paguar
  dhe sa ka mbetur; tani shton edhe rreth kur mbyllet me ritmin që tregoi vetë ajo periudhë - ose e
  thotë hapur kur nuk po zvogëlohet. Matur deri në fund të periudhës për të cilën flet raporti, jo
  deri sot, që një email i korrikut i lexuar në shtator të mos i ketë shifrat në kundërshtim me
  njëra-tjetrën.

- **139 ikona në vend të 36.** Lista e ikonave ishte ajo e kategorive të para, dhe mbeti aty edhe kur
  kategoritë u bënë 141: pesë fëmijët e «Ushqim & Pije» vizatoheshin të gjithë me të njëjtin karrocë
  tregu. U shtuan rreth njëqind - ushqim, banesë, transport, shëndet, pajisje, para, festa, sport -
  dhe 75 nënkategori të parazgjedhura morën ikonën e vet, pra asnjë familje nuk ka më dy rreshta që
  duken njësoj. Asnjë emër i vjetër nuk u hoq: një ikonë e ruajtur në bazën e dikujt vizatohet si
  gjithmonë.

### Rregulluar
- **Raporti provohet sërish sapo kthehet interneti.** Aplikacioni i hapur pa lidhje nuk e dërgonte
  dot raportin - gjë e pritshme - por as nuk provonte më derisa tabi të fshihej e të rishfaqej, që
  në një telefon të lënë në një ekran mund të jetë nesër. Tani dëgjohet kthimi i lidhjes dhe
  provohet menjëherë, duke anashkaluar pritjen e zakonshme njëorëshe: pikërisht ai çast është kur
  ia vlen të provohet.

### Ndryshuar
- **Profili pastrohet nga dy fushat e hequra.** `llogariaKategorive` dhe `llogariaEFundit` - kujtesa
  e llogarisë sipas kategorisë dhe sipas llojit - nuk lexohen e nuk shkruhen që nga 2.24.0. Tani
  hiqen edhe nga vetë rekordi, në hapjen e parë pas përditësimit. Profili sinkronizohet dhe njëra
  prej tyre mbante një çelës për çdo kategori, pra do të bartej mes pajisjeve dhe në çdo kopje JSON
  përgjithmonë, pa thënë asgjë. Shkruhet vetëm nëse ka vërtet çka hiqet.

## [2.24.0] - 2026-09-12

### Shtuar
- **Ritmi i shlyerjes te çdo borxh.** Një shënim borxhi e thoshte sa ka mbetur dhe cili ishte afati
  i rënë dakord, por jo atë që dikush do ta pyeste i pari: *kur mbaron kjo në të vërtetë*. Afati
  është marrëveshja, jo ecuria. Tani nën çdo borxh të hapur del një rresht i nxjerrë nga historiku i
  vetë atij shënimi - «Paguani mesatarisht 50,00 € në muaj. Me këtë ritëm mbyllet rreth Mars 2028 -
  edhe 18 muaj» - dhe kur ai datë e kalon afatin e shkruar, rreshti kalon në të kuqe dhe e thotë:
  «Afati i 31/12/2026 nuk arrihet pa e rritur pagesën».

  Mesatarja matet mbi muajt që ka zgjatur pagesa, jo mbi numrin e pagesave, sepse të dyja s'janë e
  njëjta gjë: tri pagesa brenda një muaji janë një muaj i rëndë, jo tre muaj që po paguhen. Dhe
  numërohen edhe muajt në të cilët nuk u pagua asgjë - deri sot, jo deri te pagesa e fundit - sepse
  pikërisht ata e largojnë fundin. Blerjet e reja mbi kartelë («shtesa») nuk hyjnë në ritëm, edhe pse
  rrinë te sa ka mbetur: ato e ndryshojnë borxhin, jo shpejtësinë me të cilën po shlyhet. Kur ritmi
  është aq i ngadalshëm sa mbyllja del mbi 20 vjet larg, faqja e thotë me fjalë në vend se të nxjerrë
  një datë që nuk do të thotë asgjë.

  Kartela e katërt sipër faqes tani është **Ritmi Mujor** - sa marrin borxhet aktive nga një muaj me
  ritmin e tanishëm, shifra kundër së cilës matet nëse një këst i ri ka vend. Numri i rreshtave të
  regjistruar, që zinte atë vend më parë, ka mbetur si rreshti i vogël nën të.

- **Nënkategoritë e hyrjeve.** Shpenzimet ishin ndarë me kohë; hyrjet jo, dhe si një rresht i vetëm
  ato i përgjigjen pyetjes së gabuar. «Rroga: 1.240 €» nuk thotë nëse ai muaj ishte i zakonshëm, nëse
  kishte orë shtesë që nuk përsëriten, apo nëse gjysma ishte një rimbursim - para që po ktheheshin,
  jo para që u fituan. U shtuan 18 nënkategori te gjashtë prej tyre: **Rroga** (Paga Bazë, Orë Shtesë,
  Shujta & Transport, Pagesa e Prapambetur), **Bonus & Shpërblime**, **Punë e Lirë**, **Qira e Marrë**,
  **Rimbursim & Kthim Parash** dhe **Dhurata të Marra** - kjo e fundit sepse në ditën e një dasme ajo
  rreshtë është më e madhe se rroga, e përzier me të tjerat nuk gjendet më kurrë.

  Si çdo herë, vijnë edhe te bazat ekzistuese (vetëm aty ku prindi është ende në listë), mbajnë
  ngjyrën e prindit, dhe riemërtohen ose fshihen lirisht. «Hyrje të Tjera» dhe «Barazim i Bilancit»
  mbeten të pandara me qëllim: ndarja e tyre nuk do t'i përgjigjej asgjëje.

### Ndryshuar
- **Shkronjat e aplikacionit janë Quicksand.** Pasqyra PDF vizatohej me Quicksand që nga dita e parë,
  kurse ekrani me Inter - dy fytyra për një produkt. Tani janë një. Skedarët vijnë nga ky origjinë si
  më parë (asgjë nuk kërkohet nga Google, aplikacioni punon njësoj pa internet) dhe janë dy, një për
  çdo nënbashkësi shkronjash, me gjithë trashësitë brenda një skedari të vetëm.

  Quicksand shkon deri te 700, kurse Inter shkonte deri te 900 dhe ndërfaqja e përdorte të gjithë,
  prandaj e gjithë shkalla e trashësive zbriti një hap: 800 dhe 900 u bënë 700, 700 u bë 600. Pa këtë,
  etiketa, shifra dhe totali - tri gjëra që dalloheshin pikërisht nga trashësia - do të vizatoheshin
  njësoj.

- **Llogaria zgjidhet çdo herë, nuk merret me mend.** Versioni i kaluar mësonte se me cilën llogari
  paguhet zakonisht një kategori dhe e mbushte fushën vetë. Në letër kursen një klikim; në praktikë
  fusha arrinte e përgjigjur, dhe herën e vetme kur kafja u pagua me kartelë e jo me kesh, ajo u
  regjistrua te llogaria e gabuar pa e parë njeri. Një llogari e gabuar është e heshtur: totalet
  mbeten të sakta, vetëm dy bilancet largohen nga njëri-tjetri, dhe del pas javësh si një barazim që
  nuk mbyllet. Asgjë këtu nuk rregullohet më shpejt sesa zgjidhet, prandaj zgjidhet.

  E njëjta rregull tani te të gjitha format që lëvizin para - transaksioni, pagesa e periodikja, kryerja
  e një plani, pagesa e borxhit dhe importimi i një ekstrakti CSV - të cilat më parë zgjidhnin në
  heshtje llogarinë e parë të listës. Përjashtim bëjnë dy rastet ku s'ka çka zgjidhet: kur është vetëm
  një llogari aktive (ose është ndezur «një llogari kryesore»), dhe kur destinacioni i një transferi
  është i ngulitur. Kujtesa përshkrim → kategori mbetet e paprekur - ajo propozon, nuk vendos, dhe
  kategoria shihet aty ku shkruhet.

### Rregulluar
- **Sipërfaqet që zhdukeshin në temën e bardhë.** Disa gjendje ishin shkruar si e bardhë me 4-12%
  tejdukshmëri - një hije vetëm mbi faqe të errët. Mbi faqen e bardhë e bardha mbi të bardhë nuk është
  asgjë: kalimi i miut dukej i vdekur dhe - më keq - një opsion i zgjedhur brenda një dialogu (monedha,
  llogaria) nuk tregonte shenjë se ishte zgjedhur. Tani janë dy ndryshore teme që errësohen mbi faqe të
  çelët, prandaj e njëjta rregull vlen për të dyja temat.

## [2.23.0] - 2026-09-05

### Shtuar
- **Filtri i shpejtë i periudhës te Tabela e transaksioneve.** Pranë fushave të datave u shtua një
  zgjedhës me intervale të gatshme: *Sot*, *Kjo Javë*, *Ky Muaj*, *Muaji i Kaluar*, *Ky Tremujor* dhe
  *Ky Vit*. Përzgjedhja e njërës prej tyre mbush menjëherë të dyja datat pa qenë nevoja të kërkohen në
  kalendar.
- **Mbajtja mend e llogarisë sipas kategorisë.** Për përdoruesit me disa llogari (kesh, kartelë
  bankare, etj.), aplikacioni mëson tani preferencën e llogarisë për çdo kategori (p.sh. kartela për
  karburant ose fatura, kesh për kafe). Kur përzgjidhet kategoria ose sugjerohet nga përshkrimi,
  llogaria përshtatet automatikisht, duke mbajtur gjithashtu llogarinë e fundit të llojit si rezervë.
- **Çipat e shumave të shpejta te pagesat e borxhit.** Te modali i pagesës së borxhit shfaqen tashmë
  çipa të klikueshëm për plotësim të menjëhershëm: shlyerja e mbetjes së plotë me një klikim (p.sh.
  «Mbetja: 150,00 €»), kësti fiks mujor nëse ka pagesë periodike të lidhur, dhe shumat më të
  shpeshta nga pagesat e mëparshme.
- **Zgjerimi i etiketave me «+N më shumë».** Lista e sugjerimeve të etiketave tregon fillimisht deri
  në 8 më të përdorurat për të shmangur mbipopullimin e pamjes në ekran, dhe shton një buton të
  thjeshtë «+N më shumë» për shfaqjen e plotë kur kërkohen të gjitha.
- **Përzgjedhja e parazgjedhur e llogarisë te pagesa e borxhit.** Shtimi i një pagese të re te një
  borxh e ka tani kutinë «Zbrite edhe nga një llogari e vërtetë» të shënjuar vetiu, pasi pagesat dhe
  kthimet e borxheve zakonisht lëvizin para reale në llogaritë ekzistuese.

### Rregulluar
- **Sinkronizimi i plotë me orën dhe zonën kohore të pajisjes.** U eliminuan mospërputhjet ku
  përllogaritjet në UTC shkaktonin zhvendosje prej disa orësh (p.sh. 2 orë më herët në eksportet PDF/Excel,
  ose humbje të transaksioneve të ditës së parë të muajit në filtra në timezone UTC+2). Tani të gjitha
  ndjekin besnikërisht kalendarin dhe orën lokale të vetë pajisjes.
- **Rrjedha e lëvizjes me tastierë në modale me shumë llogari.** Shtypja e Enter mbi fushën e shumës
  ndalon fillimisht te llogaria nëse nuk ka ende një llogari të paracaktuar, dhe pas zgjedhjes së
  llogarisë kalon automatikisht te kategoria.
- **Pavarësia e testit të raporteve nga zona kohore.** Korrigjimi i `raporti.test.js` që të kalojë
  plotësisht i gjelbër në çdo timezone të makinës ku ekzekutohet.

## [2.22.0] - 2026-08-31

### Shtuar
- **Secili raport vendos vetë nëse mban pasqyrën PDF.** Deri tani PDF-ja shkonte me muajin,
  tremujorin dhe vitin, kurse javori mbetej qëllimisht i shkurtër - dhe kjo ishte një zgjedhje e
  bërë njëherë për të gjithë: kush kishte ndezur vetëm javorin nuk e shihte kurrë një pasqyrë, e
  kush e donte emailin pa skedar nuk kishte si ta hiqte.

  Tani nën çdo raport të ndezur te Cilësimet del një çelës i dytë - «Bashkëngjit pasqyrën PDF të
  javës / të muajit / të tremujorit / të vitit». Parazgjedhjet mbeten saktësisht siç ishin, sepse
  një çelës që nuk është prekur kurrë nuk lexohet si «jo»: javori vjen pa bashkëngjitje derisa ta
  kërkoni, tre të tjerët vijnë me të derisa ta hiqni. Rreshti nën emrin e raportit e thotë gjithmonë
  gjendjen e tanishme, dhe teksti i emailit shkon pas saj - mujori nuk e përmend më «pasqyrën
  bashkëngjitur këtij emaili» kur bashkëngjitja është e fikur.

- **Çdo raport tregon tani shpenzimin më të madh të periudhës.** Shifra llogaritej për të katërt
  qëmoti, por e shkruante vetëm javori: mujori, tremujori dhe vjetori e kishin në dorë dhe e
  hidhnin. «Ku shkuan paratë» thotë se te Banesa shkuan 791 €; kjo rreshtë thotë se 640 prej tyre
  ishin një lavatriçe më 18 korrik - pyetja që vjen menjëherë pas «sa shpenzova». Viti e heq kur
  ajo blerje është e vetmja e ditës më të shtrenjtë, sepse atëherë do të ishte i njëjti fakt dy
  herë.

- **Dërguesi i raporteve zgjidhet te Cilësimet.** Funksioni e pranonte një adresë dërguesi që nga
  dita e parë, por asgjë në aplikacion nuk e shkruante dot: raportet niseshin gjithmonë nga adresa e
  parazgjedhur e Resend-it, e cila lejon vetëm një marrës - vetë llogarinë tuaj. Tani te kartela e
  raporteve ka një fushë «Dërguesi». Kush ka verifikuar një domen te Resend shkruan aty një adresë
  të tij - «FinanCare Personal <raporte@domeni-juaj.com>» - dhe që andej raportet mund t'i shkojnë
  çdo adrese. Fusha kontrollohet në vend: një adresë e gjysmuar ndalet aty, e jo pas një muaji te
  një raport që dështoi në heshtje.

- **Raporti mujor tregon qëllimet e kursimit dhe borxhet.** Që të dyja janë pjesë të librit që
  mund të rrinë muaj të tërë pa u parë: asgjë nuk i nxjerr para syve, dhe nuk lëvizin veçse kur dikush
  shkon t'i kërkojë. Tani mujori i mban në fund, nga tre secila.

  Te qëllimet, shiriti është historia e plotë e qëllimit dhe rreshta poshtë tij është pjesa e këtij
  muaji: sa hyri, sa mbeten dhe - kur qëllimi ka afat - rreth sa duhet çdo muaj për të mbërritur më
  kohë. Një muaj që nuk shtoi asgjë e thotë me fjalë; pikërisht ai është qëllimi që ia vlen të
  shihet. Qëllimet e arritura nuk shfaqen: raporti është për atë që është ende në punë.

  Te borxhet, shiriti tregon sa është shlyer nga shënimi dhe rreshta poshtë sa u pagua këtë muaj e
  sa mbetet. Shënimet mbeten jashtë çdo bilanci, ashtu si kudo tjetër në aplikacion - këtu vetëm
  raportohen. Të dy drejtimet janë bashkë, por fjalët ndryshojnë: një borxh «paguhet», një hua e
  dhënë «arkëtohet». Shënimet e mbyllura dhe të arkivuarat nuk dalin.

- **Logoja e humbi parullën e produktit tjetër.** Nën fjalën «FinanCare» rrinte «POS, ORDER & MORE»
  - parulla e programit të arkës, jo e këtij. Në menu, te fundi i faqes, te koka e pasqyrës PDF dhe
  te emaili ajo rresht ishte gjithsesi e palexueshme në atë madhësi, dhe atje ku lexohej, thoshte
  diçka që nuk ka të bëjë me këtë aplikacion. Tani stema është vetëm shenja, «FinanCare» dhe
  «PERSONAL», me fjalën të qendërzuar përballë shenjës. Pasqyra PDF e merr tani logon me shenjën
  jeshile dhe fjalën blu në vend të asaj krejt të zezë, dhe në pesëfishin e madhësisë ku printohet,
  që të mos dalë e ashpër në letër.

- **Raportet tregojnë edhe etiketat tuaja.** «Ku shkuan paratë» i ndan paratë sipas kategorive, që
  janë raftet e vetë aplikacionit; etiketat janë ato që i shkruani vetë - «pushime2026», «makina» -
  dhe pikërisht ato nuk merren dot me mend nga një përmbledhje. Nën kategoritë del tani «Sipas
  etiketave» me pesë më të mëdhatë, me të njëjtat ngjyra që kanë te Statistikat. Një transaksion me
  dy etiketa numërohet i plotë te secila, prandaj përqindjet lexohen si «kaq nga muaji shkoi këtu»
  dhe mund t'i kalojnë 100 bashkë - njësoj si te paneli në aplikacion. Një libër që nuk përdor
  etiketa nuk e sheh fare seksionin - prandaj e mban edhe javori, pa u zgjatur për askënd.

### Ndryshuar
- **Emaili i raportit lexohet më mirë në telefon.** Kartela ishte 600 piksel e ngulitur, pra në një
  ekran 375 pikselësh dilte jashtë dhe kërkonte tërheqje anash; tani është e rrjedhshme me kufi 600,
  dhe nën 480 piksel tri shifrat e para (hyrje, shpenzime, bilanc) radhiten njëra nën tjetrën në
  vend që të shtrydhen në nga një të tretë ekrani. Outlook-u, që nuk e njeh `max-width`, e merr
  gjerësinë fikse si më parë përmes një tabele të kushtëzuar.

- **Grafiku i javës dhe i muajit i tregojnë shifrat.** Tremujori i kishte, javori dhe mujori jo -
  shtylla thoshte «kjo ditë ishte më e rëndë se ajo», por jo sa. Tani secila shtyllë e mban vlerën
  sipër; një ditë pa shpenzime mbetet pa numër, sepse mungesa e shtyllës e ka thënë tashmë. Viti
  mbetet pa shifra: dymbëdhjetë numra në një rresht do të mbivendoseshin.

- **Shifrat nuk këputen më në fund të rreshtit.** «853,55» në një rresht dhe «€» në tjetrin duket si
  gabim i shabllonit; brenda fjalive hapësirat e shumave tani janë të pathyeshme. Emaili gjithashtu
  e deklaron veten si dizajn i çelët, që një klient në modalitet të errët të mos e kthejë përgjysmë.

### Rregulluar
- **Instalimi i aplikacionit shkarkon 230 kB më pak.** Shërbyesi i punës (service worker) ruante në
  fillim edhe dy copa kodi që asnjë klikim nuk i arrin dot: `html2canvas` dhe `DOMPurify`, që jsPDF
  i kërkon vetëm për funksionin `doc.html()` - e ky aplikacion i vizaton vetë të dyja pasqyrat, pra
  atë funksion nuk e thërret askund. Tani ato nuk paraprakisht-ruhen: 3,54 MB në vend të 3,77 MB, në
  çdo instalim dhe pas çdo versioni. Asgjë nuk humbet jashtë linje - eksportet, fontet dhe pasqyra
  PDF ruhen si më parë.

- **Pasqyra e bashkëngjitur mban emrin e periudhës së vet.** Emri i skedarit dilte nga datat, dhe
  vetëm një muaj i plotë ose një vit i plotë njihen ashtu; një javë apo një tremujor vinin të dyja
  si `pasqyra-e-periudhes.pdf`, pra në kuti postare nuk dalloheshin nga njëra-tjetra. Tani raporti
  ia jep skedarit emrin që tashmë e di - `pasqyra-e-jav-s-10-16-gusht-2026.pdf`,
  `pasqyra-e-tremujorit-te-trete-2026.pdf`. Emrat e muajit dhe të vitit mbeten pikërisht siç ishin.

## [2.21.1] - 2026-08-31

### Ndryshuar
- **Koka e emailit mban logon, jo emrin e shkruar.** Pasqyra PDF që udhëton bashkë me raportin e ka
  logon në krye; vetë emaili që e dërgon e kishte fjalën «FinanCare» të shkruar me shkronja të
  zakonshme. Tani koka mban të njëjtën stemë si aplikacioni dhe si pasqyra: logon si figurë, me
  fjalën «PERSONAL» pranë saj.

  Logoja e aplikacionit është SVG dhe asnjë klient emaili nuk e shfaq atë me siguri - Gmail-i e heq
  fare - prandaj u shtua një kopje PNG, `LogoEmail.png`, e prodhuar nga `npm run ikonat` mbi të
  njëjtin fond kaltërosh që ka koka. Ajo kopje merret nga vetë faqja ku e keni ngritur aplikacionin,
  jo nga ndonjë server tjetër. Nëse raporti niset nga një adresë që e sheh vetëm ai kompjuter -
  `localhost` ose rrjeti i shtëpisë - koka mbetet siç ishte, sepse fjala e shkruar është më e mirë
  se një figurë e thyer në çdo kuti postare. Po ashtu, kur klienti i emailit i bllokon figurat,
  teksti zëvendësues del i stiluar si më parë: koka nuk mbetet kurrë bosh.

  Grafikët e emailit mbeten tabela me ngjyra, jo figura, dhe asnjë shifër e raportit nuk ndryshoi.

## [2.21.0] - 2026-08-27

### Shtuar
- **Çdo rresht i Statistikave hapet.** Renditja e kategorive dhe ajo e etiketave thoshin sa, e
  aty mbaronin: «Ushqim & Pije - 742,77 €» nuk thotë as kur, as për çka. Pyetja tjetër ishte
  gjithmonë e njëjta, dhe e vetmja mënyrë për ta bërë ishte faqja e transaksioneve me një filtër,
  ku humbet periudha, forma e muajit dhe çdo shifër që Statistikat sapo kishin nxjerrë.

  Tani një prekje mbi një kategori, nënkategori ose etiketë hap detajin e saj. Sipër rrinë shifrat -
  gjithsej, mesatarja ditore, mesatarja për herë, dita më e rëndë - dhe poshtë tyre dy rreshta
  konteksti që një renditje nuk mund t'i mbajë: sa ishte i njëjti zë periudhën e kaluar dhe sa
  ndryshoi, e - kur periudha është një muaj dhe kategoria ka buxhet - sa prej tij është shpenzuar.
  742 € për ushqim është një shifër; 742 € nga 700 € është një vendim.

  Pjesa tjetër ndahet në tri pamje, sepse e gjitha në një kolonë do të ishte më shumë rrëshqitje se
  faqja prej së cilës u hap. «Ditët» mban kalendarin e muajit të ngjyrosur vetëm nga ai zë dhe ditët
  një nga një, ku secila hapet te blerjet që e bënë - me përshkrimin, llogarinë dhe etiketat - ose
  të gjitha njëherësh me një buton. «Ndarja» mban nënkategoritë (ose kategoritë, kur hapet një
  etiketë), etiketat, llogaritë dhe madhësinë e blerjeve. «Ritmi» mban ecurinë ditë pas dite
  përballë periudhës së kaluar, ditët e javës dhe gjashtë muajt e fundit të atij zëri - i vetmi
  panel që nuk e ndjek periudhën: nëse diçka është zakon apo ishte thjesht një muaj i vetëm nuk mund
  të thuhet duke parë vetëm atë muaj.

  Butoni «Hapi te transaksionet» i çon po ato rreshta te lista, ku mund të ndryshohen. Faqja e
  transaksioneve i lexon tani filtrat edhe nga adresa (`?kategoria=`, `?etiketa=`, `?llogaria=`) e
  pastaj i heq prej saj, sepse filtrat janë të vetat dhe mbeten të ndryshueshme.

- **Një llogari hapet si pasqyrë.** Rreshtat te «Llogaritë» hapen po ashtu, por jo si ndarje
  shpenzimesh. Një llogari nuk pyetet «ku shkuan paratë» - pyetet «çka lëvizi këtu dhe ku qëndron» -
  prandaj brenda është një pasqyrë: bilanci i hapjes (aty ku e la periudha e kaluar, jo bilanci
  fillestar i llogarisë), hyrjet, daljet, ndryshimi, dhe ditët një nga një me bilancin që mbylli
  secila. Çdo ditë hapet te lëvizjet e veta, me shenjë.

  Transferet numërohen këtu plotësisht, ndonëse asnjë shifër tjetër e aplikacionit nuk i numëron:
  ato nuk janë as hyrje as shpenzim për ditarin, por janë pikërisht çka e lëvizi këtë llogari, dhe
  një pasqyrë që i fshihte nuk do të përputhej me bilancin përbri. Te «Ndarja» - për çka u paguan me
  të, çka hyri, cilat etiketa, dhe transferet veçmas, sepse ato lëvizin para pa blerë asgjë. Te
  «Ecuria» - ku ka qenë bilanci i saj gjashtë muajt e fundit.

- **I njëjti rresht hapet nga kudo ku shfaqet.** Unaza e ndarjes te Statistikat (te legjenda, e cila
  është pjesa me emër dhe që punon me tastierë), paneli «Shpenzimet sipas Kategorisë» dhe rreshtat e
  buxheteve në ballinë, renditja e kategorive te faqja e Vitit, kartat e buxheteve dhe kartat e
  llogarive - të gjitha çojnë te po ai detaj. «Buxheti i ushqimit është në 97%» dhe «për çka» janë
  një pyetje e vetme e bërë dy herë.

  Aty ku periudha nuk mund të thuhet me ndershmëri, lidhja nuk vihet fare. Zgjedhësi i periudhës te
  Statistikat njeh «këtë muaj», «muajin e kaluar», «këtë vit» dhe «gjithçka» - jo një muaj a vit
  çfarëdo - prandaj një buxhet që po lexohet për marsin, ose një vit i shkuar te faqja e Vitit,
  mbetet rresht i thjeshtë në vend të një lidhjeje që do të hapte shifrat e gushtit nën titullin e
  marsit. Po ashtu një buxhet kategoria e të cilit është fshirë: buxheti i mbijeton kategorisë, por
  nuk ka çka të hapë.

  Çdo shifër del nga të njëjtat funksione që nxjerrin faqen, mbi një nënbashkësi të zgjedhur
  njësoj si rreshti - prandaj totali në kokë është pikërisht numri që u prek. Një kategori kryesore
  merr me vete gjithë familjen, sepse ashtu ishte renditur; një nënkategori merr vetëm veten.

  Zëri i hapur rri te adresa (`?zeri=…`), pra butoni i kthimit e mbyll, rifreskimi e rihap dhe një
  ndarje e caktuar mund të dërgohet si lidhje. Emri, ngjyra dhe ikona lexohen nga vetë të dhënat e
  jo nga lidhja, kështu që një kategori e riemërtuar hapet me emrin e ri dhe një e fshirë nuk hapet
  fare.

## [2.20.0] - 2026-08-24

### Shtuar
- **Shifrat e muajit mund të numërohen sipas muajit që pagesa mbulon.** Te një pagesë e përsëritur
  ka prej kohësh fushën «për cilin muaj është» - qiraja e shtatorit merret në fund të gushtit, rroga
  e gushtit vjen më 1 shtator - dhe çdo transaksion i krijuar prej saj e mban atë përgjigje brenda
  vetes. Deri tani ajo përgjigje shkonte vetëm te përshkrimi: asnjë shifër nuk e lexonte, prandaj
  një qira shtatori e marrë më 22 gusht rrinte te hyrjet e gushtit dhe e bënte muajin të dukej 600 €
  më i mirë se ç'ishte.

  Çelësi i ri te Cilësimet e vë atë përgjigje në punë. I ndezur, hyrjet dhe shpenzimet e muajit te
  Paneli, Statistikat dhe Viti numërohen te muaji që pagesa mbulon. I fikur - dhe kështu vjen -
  asgjë nuk ndryshon nga më parë.

  Ku *nuk* vlen është po aq e qëllimshme. Bilanci, parashikimi, limiti ditor dhe buxhetet ndjekin
  gjithmonë ditën kur paratë lëvizën vërtet, sepse ato përgjigjen se sa para keni, jo si shkoi
  muaji; një bilanc që rrinte «i rregullt» duke mos u pajtuar me bankën do të ishte më keq se një
  bilanc thjesht i hershëm. Pasoja duhet ditur: me çelësin e ndezur «Kursimi i Muajit» mund të mos
  përputhet me sa u rrit bilanci, prandaj kartelat e muajit mbajnë nënshkrimin «sipas muajit që
  mbulojnë» që të dihet cilës pyetje i përgjigjen.

  Vlen vetëm për periudha që janë muaj të plotë. Një rresht që mbulon shtatorin nuk ka ditë brenda
  javës së 14-ës, prandaj një raport javor që do ta nderonte këtë do të gëlltiste qiranë e një muaji
  brenda shtatë ditëve; grafikët ditorë dhe kalendari mbeten po ashtu te data reale. Pasqyra PDF dhe
  raportet me email numërojnë sipas datës reale gjithashtu - ato janë lista lëvizjesh me bilanc në
  ecuri, ku radha kronologjike është vetë kuptimi.

## [2.19.0] - 2026-08-24

### Shtuar
- **Barazimi i një llogarie me bilancin real.** Te kartela e çdo llogarie ka tani një buton me
  peshore: shkruani sa ka vërtet llogaria - shifrën e bankës ose paratë e numëruara në dorë - dhe
  dritarja tregon të dyja shifrat njërën mbi tjetrën me diferencën mes tyre, pastaj e shënon atë
  diferencë si transaksion.

  Kategoria «Barazim i Bilancit» ekzistonte që në fillim me këtë punë në mendje, por asgjë nuk e
  përdorte: diferenca duhej llogaritur me kalkulator dhe shënuar me dorë, dhe zakonisht përfundonte
  te «Shpenzime të Tjera», ku gënjen statistikën duke u dukur kategori e përdorur. Tani zgjidhet
  vetvetiu ana e duhur - hyrje kur llogaria ka më shumë se sa thotë aplikacioni, shpenzim kur ka më
  pak - dhe mund të ndërrohet nëse doni tjetër.

  Bilanci vazhdon të mos shkruhet kurrë drejtpërdrejt. Ai llogaritet gjithmonë nga bilanci fillestar
  plus rreshtat, prandaj një korrigjim i fshehtë do të ishte pikërisht ajo që është vetë problemi:
  një shifër që askush nuk e gjurmon dot. Rreshti i barazimit është i dukshëm, i datuar, i
  kategorizuar dhe fshihet si çdo tjetër. Diferenca llogaritet në cent, që dy shifra që përputhen
  deri te centi të dalin «s'ka çka të barazohet» e jo një korrigjim prej 0,004 €.

  Dritarja e kujton edhe rendin e duhur: një pagesë borxhi e lënë vetëm si shënim, një transaksion
  te llogaria e gabuar ose një blerje e shënuar dy herë e shpjegojnë diferencën më shpesh se paratë
  e humbura - dhe ato ndreqen, nuk barazohen.

## [2.18.0] - 2026-08-24

### Shtuar
- **Disa transaksione zhvendosen te një llogari tjetër përnjëherë.** Kur ka më shumë se një llogari,
  te faqja Transaksionet çdo rresht merr një kutizë dhe shiriti sipër tabelës pyet vetëm se ku të
  shkojnë. Kutiza te koka e tabelës shënon çdo rresht që lanë filtrat - jo vetëm faqen që shihet -
  sepse rasti për të cilin u shkrua është pikërisht një muaj i tërë i regjistruar te një llogari e
  vetme dhe pastaj i ndarë më vonë: një llogari te dyqani, një kuletë e dytë, para që nuk ishin
  kurrë të asaj llogarie.

  Ndryshon vetëm llogaria. Data, vlera, kategoria dhe çdo lidhje që mban rreshti mbeten ashtu siç
  ishin, prandaj totalet e muajit lexohen njësoj pas zhvendosjes - thjesht të ndara mes dy
  llogarive. Transferet mbeten ku janë me qëllim: një transfer i ka të dyja anët të shënuara, kështu
  që zhvendosja e njërës ose nuk lëviz asgjë, ose është vendim se cila anë ishte fjala - dhe asnjëra
  nuk merret me mend nga një kutizë e shënuar. Konfirmimi thotë sa rreshta lëvizin, për sa para, dhe
  sa transfere u lanë jashtë.

### Rregulluar
- **Kthimi i një huaje nuk zë më një kategori shpenzimi.** Te formulari i pagesës së një borxhi
  kategoria vinte gati nga vetë shënimi i borxhit. Për një «hua e dhënë» kjo ishte e gabuar: paraja
  që kthehet është *hyrje*, kurse kategoria e shënimit ishte e shpenzimeve - pra transaksioni ruhej
  nën një kategori shpenzimi që zgjedhësi poshtë saj as nuk mund ta shfaqte, sepse ai liston vetëm
  kategori hyrjeje. Tani kategoria e gatshme merret vetëm nëse i përket llojit të transaksionit;
  përndryshe fusha rri bosh dhe duhet përgjigjur, gjë që ruajtja e kërkonte tashmë.

  Transaksionet e ruajtura më parë mbeten si janë - ndreqja bëhet duke i hapur një herë dhe duke
  zgjedhur kategorinë e duhur.

## [2.17.1] - 2026-08-23

### Rregulluar
- **Nuk ofrohen më periudha nga koha kur ditari nuk ekzistonte.** Zgjedhësi i raportit numëronte
  gjashtë periudha prapa pa pyetur nëse ka çka të raportojë në to, prandaj një ditar që nis në
  qershor 2026 ofronte «Viti 2025», «Viti 2024» e kështu deri në 2020 - raporte që mund të vinin
  vetëm bosh. Tani rreshtat ndalen te periudha ku bie transaksioni i parë; periudha ku ditari *nis*
  mbetet, sepse ajo ka diçka brenda.

- **As rruga automatike nuk dërgon për një periudhë që mbaroi para transaksionit të parë.** Një
  periudhë bosh *brenda* një ditari në përdorim vlen një email - ajo është shenja që një javë mbeti
  pa u shënuar. Një periudhë nga para se ditari të nisë është gjë tjetër, dhe i njëjti email për të
  thotë diçka që nuk qëndron: ndezja e raportit javor ditën e tretë me aplikacionin nuk duhet t'ju
  sjellë raport për javën para se ta kishit.

  Për të tilla periudha nuk shkruhet asnjë shënjë. Kjo mbyll edhe një aksident që ishte i mundur më
  parë: një pajisje ku ditari ende nuk kishte mbaruar sinkronizimin mund ta pretendonte muajin dhe
  të niste një raport bosh prej tij, dhe shënja pastaj i heshtte të gjitha pajisjet e tjera. Tani
  ajo pajisje hesht dhe ia lë radhën asaj që e ka historinë.

## [2.17.0] - 2026-08-23

### Shtuar
- **Raporti mund të dërgohet edhe për periudhën që ende po rrjedh.** Deri tani zgjedhësi ofronte
  vetëm periudha të mbyllura, kurse pyetja që dikush hap kartelën për ta bërë është zakonisht
  «si po shkon **ky** muaj» - ai i kaluari ka ardhur tashmë me email. Tani rreshti i parë i
  zgjedhësit është periudha aktuale, e shënuar «Ende në vazhdim - shifrat deri sot».

  Tri gjëra ndryshojnë kur periudha s'ka mbaruar. Shifrat ndalen te sot, jo te dita e fundit e
  periudhës - një muaj i vizatuar deri më 31 kur jemi më 23 ka tetë ditë bosh në çdo grafik dhe
  lexohet sikur shpenzimi u ndal. Krahasimi pritet te e njëjta pikë e periudhës së kaluar: 23 ditë
  gushti kundrejt 31 ditëve korriku do të raportonte një rënie prej një të katërte në një muaj që
  po ecën baraz - numri më ngatërrues që kjo faqe mund të nxirrte, dhe pikërisht ai mbi të cilin
  dikush do të vepronte. Dhe emaili e thotë me fjalë, në krye, se periudha s'ka mbaruar.

  **Asnjë shënjë nuk shkruhet për një periudhë që ende rrjedh.** Një muaj i shënuar si i dërguar do
  të gjendej nga rruga automatike në fillim të muajit tjetër dhe do të merrej si i kryer - raporti i
  vërtetë i atij muaji nuk do të vinte kurrë, dhe asgjë nuk do ta thoshte pse.

- **Fundi i emailit të çon te Cilësimet.** Fjala «Cilësimet» tani është lidhje drejt aplikacionit
  që e përgatiti raportin. Emaili lexohet në telefon, orë pas herës së fundit që u hap aplikacioni,
  dhe askush nuk shkruan një adresë përmendsh për të gjetur një faqe cilësimesh. Lidhja vihet
  vetëm kur adresa është e arritshme nga jashtë: një email i nisur nga `localhost` ose nga rrjeti i
  shtëpisë e mban fjalën si më parë, sepse një lidhje që punon vetëm në një makinë është më keq se
  asnjë - lexuesi e shtyp, merr gabim, dhe fajëson raportin.

### Rregulluar
- **Data te Paneli fillon me shkronjë të madhe.** «e diel, 23 gusht 2026.» shkruhet me pikë në
  fund, pra është fjali dhe do shkronjë të madhe në krye: **E** diel. Dita dhe muaji brenda saj
  mbeten të vogla, siç kërkon drejtshkrimi i shqipes dhe ndryshe nga anglishtja.

## [2.16.0] - 2026-08-22

### Shtuar
- **Statistikat u ndanë në katër pamje.** Faqja ishte një kolonë e vetme me dhjetë panele, që në
  telefon do të thoshte rreth njëmbëdhjetë ekrane rrëshqitje deri te i fundit - dhe i fundit ishte
  pikërisht aty ku rrinin përgjigjet. Tani janë katër skeda, të ndara sipas pyetjes që bëhet, jo
  sipas mënyrës si llogariten shifrat: **Përmbledhje** (shifrat kryesore, bilanci ndër muaj me
  parashikimin, drejtimi i gjashtë muajve), **Kategoritë** (ku shkuan paratë), **Ritmi** (kur
  dolën) dhe **Llogaritë** (nga cila llogari). Pamja e hapur qëndron te adresa
  (`?pamja=ritmi`), pra butoni i kthimit lëviz mes tyre dhe një pamje mund të mbahet e hapur.

- **Pesë grafikë të rinj.**
  - **Sa shpejt po shpenzohet** - shuma e mbledhur ditë pas dite, përballë të njëjtës pjesë të
    periudhës së kaluar. Një shtyllë për çdo ditë është pothuajse e palexueshme, sepse shpenzimi
    është me kërcime; shuma që vetëm rritet është forma që një njeri e gjykon me një shikim, dhe
    pyetja e vetme që i bëhet - *a jam para apo pas se herës së kaluar?* - është ajo që vlen në
    mes të muajit.
  - **Sipas ditës së javës** - shtatë shtylla me **mesataren** për çdo ditë të tillë, jo shumën.
    Një muaj mban pesë të shtuna dhe katër të marta po aq shpesh, dhe një renditje sipas shumës
    do të tregonte kalendarin në vend të zakonit.
  - **Kalendari i muajit** - çdo ditë e ngjyrosur sipas asaj që doli, në pesë shkallë. Kategoritë
    thonë *çfarë* dhe ritmi thotë *sa shpejt*; asnjëra nuk thotë *kur*, dhe «kur» është modeli që
    njeriu e njeh menjëherë te muaji i vet - java e pagës, dy fundjavat që kushtojnë sa katër.
  - **Ndarja e shpenzimeve si unazë** - forma e periudhës me një shikim: një kategori me bisht,
    apo gjashtë sish afërsisht të barabarta.
  - **Sipas madhësisë së shpenzimit** - sa para dhe sa blerje bien në secilin brez vlere. Nëse
    pak blerje mbajnë shumicën e parave, kursimi vjen nga ato; nëse i mban brezi më i vogël, vjen
    nga zakoni i përditshëm. Janë dy probleme të ndryshme dhe duken njësoj te një listë kategorish.

- **Paneli i transfereve.** Transferet kishin vetëm një numër te kutitë sipër; tani te pamja
  «Llogaritë» shihet edhe lista e tyre, me rreshtin që thotë pse nuk numërohen as si hyrje as si
  shpenzim në asnjë shifër të faqes.

### Ndryshuar
- **Kutitë e shifrave rrinë te pamja «Përmbledhje».** Tetë kuti në telefon janë katër rreshta para
  se të fillojë grafiku i parë; tani secila pamje nis me atë që pamja premton.
- **Kalendari dhe krahasimi i ritmit shfaqen vetëm kur kanë kuptim** - kalendari për një muaj,
  krahasimi për një periudhë që ka një të mëparshme. Te «Gjithçka» mungojnë të dyja, sepse një
  kalendar prej vitesh është një mur qelizash dhe një krahasim pa periudhë të mëparshme nuk ekziston.
- **Pamja «Llogaritë» shfaqet vetëm kur ka disa llogari** - pra kur çelësi «Përdor vetëm një llogari
  kryesore» është i fikur dhe ka më shumë se një llogari aktive. Ndryshe skeda do të hapej mbi një
  rresht që përsërit bilancin dhe një listë transferesh që s'ka nga të vijë.

## [2.15.0] - 2026-08-22

### Shtuar
- **Tri raporte të reja me email: javor, tremujor dhe vjetor.** Deri tani ishte një i vetëm, ai
  mujor, dhe ai është periudha e gabuar për shumicën e pyetjeve: një muaj është tepër vonë për të
  parë se ku po shkon java, dhe tepër i shkurtër për të parë nëse një shprehi po rritet apo po bie.
  Tani janë katër, secili me çelësin e vet te Cilësimet, dhe secili niset kur mbyllet periudha e
  vet - hera e parë që hapet aplikacioni pas saj.

  Nuk janë i njëjti raport me data të tjera. **Javori** është një shtytje e shkurtër: shtatë ditët
  si grafik, shpenzimi më i madh i javës dhe pagesat që vijnë brenda shtatë ditëve - pa
  bashkëngjitje, sepse një PDF çdo të hënë është një email që fiket. **Mujori** mbetet pasqyra:
  javët e muajit si grafik, ku shkuan paratë, sa mbeti nga çfarë hyri, buxhetet që u mbushën mbi
  80%, dhe pasqyra e plotë PDF. **Tremujori** është aty ku një shprehi bëhet e dukshme: tre muajt
  krah për krah me hyrjet e shpenzimet, mesatarja mujore dhe kategoritë që lëvizën më shumë ndaj
  tremujorit para. **Vjetori** është historia e vitit - dymbëdhjetë muajt si grafik, muaji më i
  shtrenjtë dhe më i kursyeri, çfarë u rrit e çfarë u ul, dita më e shtrenjtë, dhe krahasimi me
  vitin paraardhës; i njëjti llogaritje që tregon faqja **Viti**, pra emaili dhe ekrani nuk mund
  të thonë dy gjëra të ndryshme.

- **Grafikë brenda vetë emailit.** Shtylla ditore e javore, tre e dymbëdhjetë muaj krah për krah,
  shiriti i ndarë sipas kategorive dhe matësi i kursimit. Të gjitha janë tabela me ngjyrë sfondi,
  jo figura: një figurë do të thoshte ose një kërkesë te një server i jashtëm - që ky aplikacion
  nuk e ka dhe nuk do ta ketë - ose një imazh që Gmail-i e heq. Kështu emaili hapet i plotë edhe
  kur klienti i bllokon figurat, dhe nuk kushton asnjë kërkesë rrjeti.

### Ndryshuar
- **Një instalim për të katër raportet.** I njëjti funksion te projekti juaj, i njëjti çelës i
  Resend, e njëjta adresë marrëse; ndryshojnë vetëm çelësat te Cilësimet. Kush e ka instaluar
  raportin mujor nuk ka çfarë të bëjë - ndez atë që do dhe mbaron aty. Kartela u riemërua në
  **«Raportet me Email»** dhe dërgimi me dorë tani pyet edhe llojin, jo vetëm periudhën.

- **Rreshtat shënjues të muajve të dërguar mbeten ashtu siç ishin.** Muaji vazhdon të shkruhet si
  `raporti:2026-07`, pa llojin brenda, kurse tre llojet e reja janë të emërtuara veçmas
  (`raporti:javor:2026-W33`). Një skemë më e rregullt do t'i bënte të gjithë muajt e dërguar të
  dukeshin të padërguar - domethënë do t'i dërgonte edhe një herë.

- **Kur mbyllen disa periudha njëherësh, raportet nisen njëri pas tjetrit.** Më 1 janar një ditar
  me të katërt të ndezur ka katër raporte për të dërguar; nisen me radhë, nga periudha më e
  shkurtër te më e gjata, në vend që të godasin njëkohësisht një funksion të vetëm dhe kufirin e
  një llogarie Resend.

## [2.14.1] - 2026-08-22

### Rregulluar
- **«Për cilin muaj është» numërohet nga data e skedulës - tani thuhet e tregohet.** Zgjedhja
  «Muaji i ardhshëm (p.sh. qiraja e shtatorit, marrë në gusht)» fliste për ditën kur i merrni
  paratë, kurse aplikacioni e ka numëruar gjithnjë nga *data e vetë pagesës te skedula*. Për një
  qira me datë 1 shtator, që mbulon shtatorin por merret ditët e fundit të gushtit, të dyja
  leximet japin përgjigje të ndryshme - dhe përshkrimi dilte «Tetor 2026» kur duhej «Shtator 2026».

  Data e skedulës mbetet e vetmja pikë e qëndrueshme (e njëjta pagesë nuk mund të mbulojë dy muaj
  të ndryshëm varësisht se sa herët u pagua, dhe një skedulë e lënë tre muaj pa u konfirmuar duhet
  t'i shënojë të tria pagesat me muajt e vet), prandaj ndryshuan fjalët, jo llogaritja:
  «Muajin para datës», «Muajin e vetë datës», «Muajin pas datës», secila me shembullin te e njëjta
  datë - 1 shtator.

- **Muaji i mbuluar shihet para se të shkruhet.** Te formulari i pagesës, poshtë zgjedhësit, del
  vetë përshkrimi që do të krijohet - *Qera Obejkti - Mergimi · Shtator 2026* - dhe te dritarja e
  konfirmimit çdo rresht e mban muajin pranë datës. Një zgjedhje një hap e gabuar dukej vetëm pasi
  ishte shkruar te një transaksion i regjistruar tashmë.

## [2.14.0] - 2026-08-22

### Shtuar
- **Një pagesë e përsëritur mund të konfirmohet edhe para se t'i vijë data.** Paratë rrallë lëvizin
  saktësisht ditën e shënuar te skedula: qiraja e datës 1 shpesh merret ditët e fundit të muajit
  paraprak, një këst paguhet dy ditë më herët sa për të mos u harruar. Deri tani shenja e konfirmimit
  dilte vetëm pasi kalonte data, pra pagesa e bërë më herët nuk kishte se ku të shënohej si pagesë e
  asaj skedule - ose shtohej si transaksion i veçantë, dhe atëherë skedula mbetej e pakonfirmuar dhe
  e njëjta pagesë dilte dy herë, ose pritej deri më datë, dhe regjistri nuk tregonte më ditën kur
  paratë lëvizën vërtet.

  Tani çdo pagesë aktive e ka shenjën edhe përpara datës. Hapet e njëjta dritare, që thotë hapur se
  cilës datë i takon pagesa, me çfarë date po regjistrohet dhe ku shkon radha pas saj. Transaksioni
  merr ditën kur lëvizën vërtet paratë, kurse muaji i mbuluar te përshkrimi, identifikuesi i
  transaksionit dhe hapi i skedulës mbeten pikërisht ata që do të ishin po ta kishit konfirmuar
  ditën e datës - pra edhe një pajisje tjetër që sinkronizohet më vonë e njeh si të njëjtën pagesë,
  jo si të dytë.

  Konfirmimi para kohe merr vetëm pagesën e radhës, kurrë dy të ardhshmet njëherësh; një skedulë e
  pauzuar ose e mbaruar nuk konfirmohet dot më herët.

### Rregulluar
- **Dritarja e konfirmimit i tregonte hyrjet si para që dalin.** Qiraja e marrë është skedulë si
  çdo tjetër dhe konfirmohet po aty, por totali dilte me minus dhe kolona quhej «Paguhet», edhe pse
  transaksioni regjistrohej saktë si hyrje. Tani çdo rresht mban drejtimin e vet - jeshile me plus
  për hyrjet, kuqe me minus për shpenzimet - dhe titulli bëhet «Merret» kur gjithçka në dritare
  është hyrje. Llogaritja e vlerave nuk ndryshoi; ndryshoi vetëm ajo që shfaqet.

## [2.13.0] - 2026-08-22

### Shtuar
- **«Barazim i Bilancit» - një kategori për diferencën që mbetet në fund të muajit.** Në fund të
  muajit bilanci i aplikacionit shpesh nuk përputhet me atë të llogarisë: diçka u pagua me para në
  dorë dhe mbeti pa u shënuar, ose hyri diçka që u harrua. Deri tani ajo diferencë nuk kishte ku të
  shkonte. Ose futej te «Shpenzime të Tjera», ku gënjen statistikën - duket kategori e përdorur, kur
  në të vërtetë është një gabim shënimi - ose nuk shënohej fare, dhe atëherë gabimi nuk mbetet te ai
  muaj: bartet përpara, sepse bilanci nis muajin e ri i pasaktë.

  Kategoria vjen te të dyja anët, me të njëjtin emër, ngjyrë e ikonë: te shpenzimet kur llogaria ka
  më pak se sa thotë aplikacioni, te hyrjet kur ka më shumë. Modeli kërkon dy rreshta, sepse një
  kategori mban një `lloji` të vetëm, por lexohen si një gjë e vetme.

  Vlera hyn te bilanci si çdo transaksion tjetër - kjo është e gjithë pika, që muaji i ri të nisë me
  shifrën e vërtetë. Nëse diferenca i takon muajit që shkoi e jo ditës së sotme, mjafton t'i vihet
  data e atij muaji, ose të shënohet si **shpenzim mujor**, që të mos e hajë limitin e një dite të
  vetme.

### Ndryshuar
- Ikona **Scale** (peshorja) iu shtua listës së ikonave që mund të zgjidhen për çdo kategori.

## [2.12.2] - 2026-08-19

### Rregulluar
- **Tasti i telefonit e kapërcente Kategorinë - tani ndalon te ajo.** Rregullimi i djeshëm mbeti pa
  efekt te tastiera e telefonit: `enterKeyHint` supozohej ta kthente atë tast në Enter të vërtetë,
  por jo çdo tastierë e dëgjon. Arsyeja është më e thellë - «next» nuk është shtypje tasti fare.
  Android-i ia jep shfletuesit si veprim redaktimi dhe shfletuesi kalon vetë te fusha e ardhshme
  **e shkruajtshme**, pa dërguar asgjë që faqja të mund ta dëgjojë; kategoria është buton, sepse hap
  një dritare në vend të një `<select>`, prandaj shkelej përmbi.
  <br />Tani nuk pritet më tasti, por *mbërritja*: kur fokusi vjen drejt e nga vlera te Përshkrimi,
  pa asnjë gisht që ta ketë prekur atë fushë, dhe kategoria është ende bosh - hapet zgjedhësi.
  Prekja e qëllimshme e Përshkrimit mbetet e paprekur, si edhe transferi, që nuk ka kategori. Ndalon
  te zgjedhësi, pikërisht aty ku ndalon Enter-i te kompjuteri.

## [2.12.1] - 2026-08-19

### Rregulluar
- **Tasti i tastierës së telefonit e kapërcente Kategorinë.** Te «Transaksion i Ri» shkruhej vlera,
  shtypej tasti i tastierës dhe kursori binte te *Përshkrimi* - me kategorinë, fushën pa të cilën
  transaksioni nuk ruhet, të lënë bosh pas krahëve. Enter-i e hapte zgjedhësin që nga versioni i
  kaluar, por atë tast telefoni nuk e dërgon kurrë: kur mbi të shkruhet «next», Android-i ia jep
  shfletuesit si veprim redaktimi dhe shfletuesi vetë kalon te fusha e ardhshme **e shkruajtshme**.
  Kategoria është buton - hap një dritare, nuk është `<select>` - prandaj shkelej përmbi pa u parë
  fare.
  <br />Tani tasti thotë «shko» dhe vjen si Enter i vërtetë, pra bën atë që bënte te kompjuteri: pa
  kategori të zgjedhur hap zgjedhësin, me një të zgjedhur i jep fokusin. Te transferi, që nuk ka
  kategori ku të shkohet, tastiera mbetet siç ishte.

## [2.12.0] - 2026-08-18

### Ndryshuar
- **Ditor apo mujor vendoset te vetë shpenzimi, jo te kategoria.** E njëjta kategori mban edhe
  pazarin e javës edhe furnizimin e madh një herë në sezon, prandaj kategoria ishte vendi i gabuar
  për këtë përgjigje - bashkë me të iku edhe trashëgimia te nënkategoritë dhe rregulli «transaksioni
  e mbivendos kategorinë», dy koncepte që nuk duheshin.
  <br />Tani shenja vihet aty ku e vëren njeriu: te lista e transaksioneve, çdo shpenzim ka një
  buton te «Veprime» që e kthen nga ditor në mujor dhe anasjelltas - dielli ditor, kalendari mujor -
  dhe rreshti e shfaq shenjën «Mujor» pranë llojit. Kutiza mbetet edhe brenda formularit. Kartela
  «Sa mund të shpenzoj sot», kur një blerje e vetme e kalon limitin, tani të çon te lista.
  <br />Llogaritja nuk ndryshoi: shpenzimi mujor del nga bilanci si çdo tjetër, por ndahet mbi ditët
  që kanë mbetur në vend që t&apos;i ngarkohet ditës. Çka është shënuar më parë - me `ritmi` ose me
  emrin e parë `jashteLimitit` - lexohet njësoj; ajo që humbet vlerën është vetëm shenja e vënë te
  një kategori.

## [2.11.1] - 2026-08-18

### Ndryshuar
- **«Shpenzim ditor» apo «shpenzim mujor», në vend të një mohimi.** Veçoria e mëparshme ishte një
  çelës i quajtur «nuk është shpenzim i përditshëm» - e drejtë, por e shprehur së prapthi. Tani
  kategoria e shpenzimit zgjedh hapur njërën nga të dyja, me **ditore** si parazgjedhje, sepse
  ditore janë shumica; mujore do të thotë çka bën vërtet llogaritja - shpenzimi ndahet mbi muajin
  në vend që t&apos;i ngarkohet ditës. Te lista kategoria shënohet «Mujore», te formulari i
  transaksionit kutiza thotë «Shpenzim mujor - ndahet mbi muajin, jo mbi ditën e sotme», dhe kutia
  e Panelit thotë «Shpenzime mujore sot».
  <br />Llogaritja nuk ndryshoi aspak. Zgjedhja ruhet si `ritmi`; ajo e ruajtur nga versioni i
  djeshëm (`jashteLimitit`) lexohet njësoj, pra asnjë kategori e shënuar dje nuk humbet shenjën.

## [2.11.0] - 2026-08-18

### Shtuar
- **«Nuk është shpenzim i përditshëm» - limiti ditor pushon së gënjyeri për karburantin.** Një depo
  80 € kundrejt një limiti ditor 60 € e shpallte ditën të tejkaluar dhe lëshonte njoftimin, kur ajo
  depo është tri javë vozitje: shpenzimi ishte i ditës vetëm sepse atë ditë u pagua. Tani kategoritë
  kanë një çelës për këtë - karburanti, sigurimi, pajisjet - dhe ai vlen edhe për nënkategoritë e
  tyre.
  <br />Paraja nuk zhduket nga llogaria: ajo del njësoj nga bilanci, pra çdo ditë e mbetur e muajit
  bëhet pak më e ngushtë - në shembullin e mësipërm limiti bie nga 64,29 € në 58,57 € dhe dita
  mbetet e patejkaluar. Pikërisht kështu i trajton aplikacioni prej kohësh këstet dhe blerjet e
  planifikuara; kjo vetëm ia zgjeron rregullin gjërave që i blen rrallë.
  <br />I njëjti çelës ndodhet edhe te formulari i transaksionit, për rastin e kundërt: furnizimi i
  madh mujor te një kategori që përndryshe është e përditshme. Kategoria është rregull i
  përgjithshëm, transaksioni ka fjalën e fundit - dhe kur nuk thotë asgjë, ndjek kategorinë, pra
  shënimi i mëvonshëm i «Karburant» vlen edhe për karburantin e regjistruar javën e kaluar.
  <br />Kutia «Sa mund të shpenzoj sot» e shpjegon veten: thotë sa nga shpenzimet e sotme mbetën
  jashtë llogarisë së ditës dhe, kur një blerje e vetme e kalon limitin, të kujton se mund ta
  shënoni ashtu - përndryshe çelësi do të ishte një cilësim që s'e gjen kurrë kush.

## [2.10.0] - 2026-08-18

### Shtuar
- **«Viti në një faqe» - një vit i tërë, krahasuar me atë përpara.** Statistikat e tregojnë çdo
  periudhë, vitin përfshirë, por një zgjedhës periudhe nuk ka me çfarë ta krahasojë - dhe pyetja e
  janarit është pikërisht *a ishte ky vit më i mirë se i kaluari, dhe ku ndryshoi*. Faqja e re
  përgjigjet: katër shifrat e vitit me ndryshimin ndaj vitit të kaluar, dymbëdhjetë muajt njëri pas
  tjetrit, kategoritë me pjesën e tyre dhe sa u rritën a u ulën, dhe momentet - muaji më i
  shtrenjtë, muaji më i kursyer, dita ku doli më shumë, dhe dy kategoritë që ndryshuan më shumë.
  <br />Kur viti është ende në vazhdim, krahasimi bëhet **me të njëjtët muaj** të vitit të kaluar
  dhe faqja e shkruan ("+15% ndaj 2025 (jan-gus)"): tetë muaj rroge kundrejt dymbëdhjetëve do të
  lexoheshin si rënie e të ardhurave, e cila nuk është e dhënë për financat e askujt, vetëm për
  kalendarin. Shifrat vetë mbeten të vitit të plotë.
  <br />Asnjë llogaritje e re: muajt vijnë nga `cashflow`, kategoritë nga `totalsByCategory`,
  bilancet nga `totalBalance` - po ato funksione që përdorin Paneli dhe pasqyra, pra faqja e vitit
  nuk ka si të thotë shifra të tjera.

## [2.9.0] - 2026-08-18

### Shtuar
- **«Duket se përsëriten» - abonimet gjenden vetë te historiku.** Netflix-i, palestra, qiraja dhe
  rroga janë tashmë në regjistër dymbëdhjetë herë në vit, por shpesh nuk janë kurrë te Pagesat e
  Përsëritura - pra parashikimi nuk i pret dhe asgjë nuk kujton kur afrohen. Tani faqja e tyre i
  nxjerr vetë sipër listës: njihen nga fjalët e përshkrimit (po ajo përputhje fjalësh që mëson
  kategoritë, prandaj «POS 4415 NETFLIX.COM 12.03» dhe «NETFLIX COM» janë e njëjta gjë), nga vlera
  e përafërt - një rritje çmimi nuk e prish - dhe nga ritmi që përsëritet.
  <br />Zakoni nuk ngatërrohet me abonimin: sa më i shpejtë ritmi, aq më shumë prova kërkohen - tre
  pagesa një muaj larg njëra-tjetrës janë abonim, tre pagesa një javë larg janë drekat e javës. Një
  pagesë e vonuar falet; dy ritme të ndryshme në të njëjtin varg nuk janë orar fare.
  <br />Asgjë nuk krijohet pa u pranuar: «Shto» hap formularin e zakonshëm të parambushur me emrin,
  vlerën, ritmin, kategorinë dhe datën e radhës, ku çdo hamendje korrigjohet. «×» e heq sugjerimin,
  dhe ai vendim ruhet te profili - pra një «jo» i dhënë te telefoni nuk ripyetet te laptopi.

## [2.8.0] - 2026-08-18

### Shtuar
- **Njoftime edhe për buxhetet, qëllimet dhe pagesat që presin.** Deri tani njoftimi ishte vetëm
  për limitin ditor. Tani, po me atë rregull: njoftimi vjen kur diçka **e kalon vijën**, jo kur
  gjendja vazhdon të jetë e kaluar. Blerja që e çon një buxhet mbi 80% e thotë një herë, ajo që e
  mbaron krejt e thotë një herë tjetër dhe thotë sa mbi buxhet shkoi - kurse blerjet e tjera të
  atij muaji nuk thonë asgjë. Kontributi që e mbush një qëllim kursimi përgëzohet një herë. Dhe
  pagesat e përsëritura që kanë arritur datën kujtohen një herë në ditë kur hapet aplikacioni,
  sepse ai është njoftimi që kursen një faturë të harruar.
  <br />Buxheti numëron edhe nënkategoritë, njësoj si te faqja Buxhetet, dhe i përket muajit ku bie
  transaksioni - një blerje e prapadatuar në korrik flet për korrikun. Çdo njoftim mbahet mend për
  pajisjen që e tregoi (leja e njoftimeve është e asaj pajisjeje), pra telefoni nuk hesht sepse
  laptopi e pa i pari.

## [2.7.0] - 2026-08-18

### Shtuar
- **Instalimi në ekranin kryesor, i ofruar nga vetë aplikacioni.** Deri tani «shtoje te ekrani
  kryesor» ishte diçka që duhej ta dinte përdoruesi dhe ta gjente te menyja e shfletuesit. Tani
  Paneli e ofron një herë me një njoftim që mbyllet (dhe nuk rikthehet për një muaj), kurse te
  Cilësimet ka kartelën e vet që rri aty. Te Android shtypet butoni dhe gati; te iPhone shpjegohen
  hapat te butoni i ndarjes, sepse Safari nuk i lejon faqes një buton për këtë - dhe pikërisht te
  iPhone kjo ka rëndësi, meqë Safari i fshin të dhënat e një faqeje që nuk hapet për shtatë ditë,
  ndërsa aplikacionin e instaluar nuk e prek.
- **Shtypja e gjatë mbi ikonë hap «Shto transaksion»** (dhe «Llogaritë»), pa kaluar nga Paneli.

### Rregulluar
- **Ikonat që i mungonin manifestit.** Aplikacioni deklaronte vetëm ikona 16, 32 dhe 180 piksele -
  nën atë që Chrome kërkon (192 dhe 512) para se ta ofrojë fare instalimin, prandaj te shumë
  telefona njoftimi i instalimit nuk dilte kurrë. U shtuan të dyja, bashkë me një kopje
  «maskable» për ikonat e rrumbullakëta të Android-it. Ikona e re është shenja e FinanCare mbi
  sfondin blu të errët të aplikacionit; e vjetra ishte logoja me shkrim mbi të bardhë, që në
  telefon dukej si një katror i bardhë. E njëjta ikonë përdoret edhe te njoftimet.

## [2.6.0] - 2026-08-18

### Shtuar
- **Raporti mujor me email.** Në fillim të çdo muaji, hera e parë që hapet aplikacioni dërgon
  pasqyrën e muajit që sapo u mbyll: hyrjet, shpenzimet, bilanci mbyllës dhe ku shkuan paratë në
  trup të emailit, kurse pasqyra e plotë - e ndarë sipas hyrjeve, blerjeve, kësteve e transfereve -
  shkon bashkëngjitur si PDF, po ai që nxjerr vetë aplikacioni. Shifrat i llogarit i njëjti kod që
  vizaton edhe ekranet, prandaj emaili nuk ka si të thotë një shifër tjetër nga aplikacioni.
  <br />Emaili niset nga projekti juaj i Supabase-it, jo nga ndonjë server i këtij aplikacioni -
  sepse nuk ka të tillë. Një funksion i vogël te projekti juaj mban çelësin e Resend (çelësi nuk
  guxon të rrijë te shfletuesi, ku do të ishte publik), dhe kartela e re te Cilësimet i jep hapat,
  kodin për ta ngjitur dhe një kontroll që pyet vetë projektin nëse funksioni është aty - njësoj si
  kontrolli i skemës te Sinkronizimi.
  <br />Adresa lihet bosh për llogarinë me të cilën hyni te projekti - e vetmja që Resend e pranon
  derisa të verifikoni një domen tuajin - ose shkruhet një tjetër. Edhe muaji pa asnjë transaksion
  dërgohet: pikërisht ai muaj është shenja se diçka ka mbetur pa u shënuar. Çelësi te Cilësimet e
  ndal krejt.
  <br />Me disa pajisje raporti niset një herë të vetme: kush e dërgon nuk vendoset te telefoni por
  te projekti, ku muaji «zihet» me një rresht `meta` para se emaili të niset, dhe pajisja e dytë e
  gjen të zënë. Një dërgim që dështon e ruan arsyen, e thotë te Cilësimet dhe riprovohet - jo më
  shumë se pesë herë, që një gabim i vazhdueshëm të mos bëhet pesë email në ditë.

## [2.5.1] - 2026-08-18

### Rregulluar
- **Enter te vlera e transaksionit çon te kategoria, jo te gabimi.** Forma hapet me kursorin te
  *Vlera*, dhe në telefon tasti Enter rri pikërisht nën tastierën numerike që sapo u përdor - por
  ai e dërgonte formën, e cila nuk mund të ruhet pa kategori, pra e vetmja gjë që ndodhte ishte
  «Zgjidh një kategori» me kuq. Tani Enter aty hap listën e kategorive: hapi që do të bëhej
  gjithsesi. Nëse kategoria është zgjedhur tashmë - p.sh. te një transaksion që po redaktohet -
  Enter vetëm kalon te fusha, pa e rihapur zgjedhjen mbi kokën e askujt. Te transferi, ku në vend
  të kategorisë ka llogarinë e dytë, Enter mbetet siç ishte.

## [2.5.0] - 2026-08-15

### Shtuar
- **Udhëzuesi: një udhëzim për secilën faqe, në një faqe të vetme me skeda.** Aplikacioni i
  shpjegonte gjërat aty ku ndodhnin - një fjali nën një fushë, një paragraf te një kartelë - dhe kjo
  vlen kur dikush e ka gjetur tashmë faqen e duhur. Nuk vlen kur pyetja është *ku bëhet kjo* ose
  *pse kjo shifër nuk përputhet me tjetrën*: përgjigja ndodhej diku nëpër katërmbëdhjetë faqe, dhe
  gjendej vetëm duke i hapur me radhë. Tani secila faqe ka skedën e vet me përmbledhjen, hapat me
  radhë dhe këshillat që dallojnë gjërat që ngatërrohen - plani nga buxheti, borxhi nga bilanci,
  kopja JSON nga ekstrakti CSV. Përveç faqeve ka edhe dy skeda që nuk janë faqe: *Fillimi i shpejtë*
  për gjashtë hapat e parë, dhe *Vegla të përbashkëta* për llogaritësin, fotot e faturave, tabelat
  dhe monedhën tjetër - gjëra që përsëriten kudo dhe nuk i takojnë asnjë faqeje.
  <br />Kutia e kërkimit i lexon edhe hapat e këshillat, jo vetëm titujt, sepse kush shkruan
  *dublikat* ose *shënime varri* nuk e di se te cila faqe përgjigjet - dhe pikërisht kjo është
  arsyeja pse po kërkon. Nuk kërkon as shkronjat me theks: *keste* gjen *kësti*.
- **Lidhja «Si përdoret» te koka e çdo faqeje**, e cila hap pikërisht skedën e asaj faqeje. Çdo
  skedë ka adresën e vet (`/udhezuesi/buxhetet`), pra një udhëzim dërgohet me lidhje dhe kthimi
  mbrapa te shfletuesi kthen atë që lexuat, jo listën nga fillimi. Faqja nuk e emërton udhëzimin që
  kërkon - e gjen nga adresa ku ndodhet - prandaj nuk mbetet asnjë lidhje e thyer pas një
  riemërtimi, dhe një faqe pa udhëzim thjesht nuk e vizaton butonin.

### Ndryshuar
- **`paTheks` u zhvendos te `format.js`** dhe lexohet nga të dy vendet që kërkojnë tekst shqip -
  zgjedhësi i kategorive dhe udhëzuesi - në vend që udhëzuesi të mbante një kopje të dytë të së
  njëjtës gjashtë rreshta.

## [2.4.0] - 2026-08-15

### Shtuar
- **Kategoritë që nuk përdoren më arkivohen në vend që të fshihen.** Deri tani zgjedhja ishte të
  mbaheshin përgjithmonë te çdo formular ose të fshiheshin - dhe fshirja e rishkruan të kaluarën:
  transaksionet e saj bëhen «Pa kategori» dhe statistikat e çdo muaji të shkuar ndryshojnë. Një
  kategori e arkivuar mbetet e paprekur; ajo thjesht nuk shfaqet më te zgjedhësit. Një kategori
  kryesore i merr nënkategoritë me vete, sepse një «Netflix» pa asgjë sipër nuk është ajo që kërkoi
  kush arkivoi «Abonime».
  <br />Nuk zhduket dot pa u kërkuar: te faqja **Kategoritë** një çelës i kthen në pamje me gjithë
  shifrat e tyre, dhe te dritarja e zgjedhjes butoni **«Shfaq edhe N kategori të arkivuara»** i
  sjell aty ku duhen vërtet - kur po rifutet një transaksion i vjetër. Kategoria që një transaksion
  e mban tashmë shfaqet gjithmonë te formulari i tij, e arkivuar apo jo: një fushë që e heq vetë
  përgjigjen do ta ruante rreshtin si «Pa kategori» pa e pyetur njeri. Edhe kujtesa e kategorive
  (rregullat që plotësojnë vetë fushën nga përshkrimi) nuk propozon më një kategori të arkivuar.
- **Hapi 1 e thotë vetë adresën që kërkon Supabase te Site URL**, e lexuar nga vetë faqja që po
  lexoni, me një buton *Kopjo* pranë. Më parë shkruante «adresa e këtij aplikacioni» dhe ju linte ta
  gjenit - që në telefon do të thoshte të dilnit nga faqja për ta parë, e pastaj ta shkruanit me
  dorë te një fushë në një pajisje tjetër.

### Rregulluar
- **Çelësi «një llogari kryesore» nuk thoshte asgjë kur shtypej te faqja Llogaritë.** Të njëjtin
  bllok e kanë të dyja faqet, por fjalinë e rezultatit - përfshirë atë të bashkimit që rishkruan çdo
  transaksion - e dorëzonte te faqja përmes një prop-i, dhe vetëm Cilësimet e kishin lidhur. Tani e
  thotë vetë blloku, me të njëjtën dritare në të dyja faqet.

### Ndryshuar
- **Sinkronizimi dhe Eksporto / Importo janë një faqe e vetme me dy gjysma.** Ishin dy zëra menuje
  për të njëjtën pyetje - *ku ekziston ky libër përveç këtij shfletuesi* - dhe sinkronizimi është
  vetë një eksport me një import që ndodhin vetvetiu; kush kërkonte njërën duhej ta dinte
  paraprakisht se te cila prej të dyjave ishte. Të dyja adresat mbeten të vlefshme
  (`/sinkronizimi` dhe `/te-dhena`), pra çdo lidhje e shkruar deri sot - shenja te shiriti, njoftimi
  te ekrani kryesor, `?konfiguro=1` - bie aty ku binte. Ngarkohet vetëm gjysma që shihet: pjesa e
  sinkronizimit nuk numëron rreshtat e projektit sa kohë që në ekran janë butonat e eksportit.
  <br />Te menyja mbetet **një zë i vetëm**, *Të dhënat & Sinkronizimi*, i ndezur nga të dyja
  adresat - dy zëra për të njëjtën faqe kërkonin të zgjidhej gjysma para se të dihej çfarë kishte
  secila. Edhe `sitemap.xml` i ka tani të katërta adresat që i mungonin (borxhet, planifikuara,
  sinkronizimi, importo-csv).
- **Njoftimi i kopjes rezervë u zhvendos nga Paneli te faqja ku ka çfarë të bëhet me të.** Janë tri
  rreshta tekst mbi çdo shifër të ekranit kryesor: lexohen një herë, dhe pastaj rrinë çdo ditë mes
  përshëndetjes dhe bilancit, në telefon aq sa e shtyjnë bilancin poshtë faqes. Aty ku ndodhet tani
  nuk mbyllet dot dhe nuk zhduket derisa të merret një kopje.
- **Një buxhet mbi një kategori të arkivuar e thotë atë te rreshti i vet.** Buxheti nuk ndalet nga
  arkivimi - vazhdon të masë çdo gjë që bie ende aty - por pa këtë shenjë ai lexohet si kufi mbi një
  kategori që asnjë formular nuk e ofron më.

## [2.3.0] - 2026-08-14

### Rregulluar
- **Një pajisje e pastruar nuk i mbishkruan më të dhënat e vërteta te cloud-i.** Kjo është arsyeja
  e gjithë release-it. Një tablet u pastrua me «Pastro të gjitha të dhënat», u rilidh te i njëjti
  projekt dhe dërgoi lart **127 rreshta** - llogaritë dhe 121 kategoritë e parazgjedhura që
  krijohen vetë pas një pastrimi. Ato mbajnë **të njëjtat id** në çdo pajisje që ka ekzistuar
  ndonjëherë, pra nuk u shtuan pranë kategorive të vërteta: zunë vendin e tyre, kudo. Dhe asgjë në
  aplikacion nuk kundërshtoi, sepse sipas rregullave të veta tableti mbante «ndryshime të
  padërguara», dhe ndryshimi i padërguar fiton.
  <br />Tani listat e parazgjedhura shkruhen me datën më të vjetër që ekziston (`putSeed` te
  `db.js`), pikërisht si rekordet që i paraprijnë sinkronizimit: ngjiten lart kur cloud-i nuk i ka
  parë kurrë, dhe humbasin gjithmonë ndaj asaj që cloud-i ka për të njëjtin id. Vlen njësoj te
  hapja e parë e bazës, te «Kthe listat e parazgjedhura» dhe pas çdo pastrimi.
- **…dhe humbasin edhe kur cloud-i nuk ka ndryshuar prej muajsh.** Data e vjetër e bën farën të
  humbasë vetëm nëse rreshti i cloud-it *vjen* poshtë - kurse një sinkronizim i zakonshëm merr
  vetëm çka ka ndryshuar që nga hera e fundit. Një kategori që cloud-i e mban të pandryshuar prej
  marsit nuk është në atë tufë, pra asgjë nuk vinte për ta mundur farën, dhe ngarkimi - një upsert,
  që fiton gjithmonë - e çonte emrin e fabrikës mbi atë të riemëruarin te çdo pajisje. Prandaj
  mbjellja e listave tani i kërkon sinkronizimit të radhës **tabelën e plotë**, jo vetëm ndryshimet.
- **Faqja Kategoritë ishte e prishur nga një emër klase i përplasur.** `.fcp-cat-group` ishte
  përcaktuar në dy skedarë: te ModalForms.css si titulli i grupit brenda zgjedhësit të kategorive -
  flex, i vogël, VERSALE, me hapësirë mes shkronjash - dhe te Personal.css si «një prind bashkë me
  nënkategoritë e tij». CSS-ja nuk ka shtrirje, pra faqja i merrte të dyja: nënkategoritë dilnin
  *përkrah* prindit e jo poshtë tij, dhe çdo emër shkurtohej në «USHQI...» me shkronja të mëdha.
  Personal.css nuk e mbulonte dot, sepse cakton vetëm `min-width` - `display: flex` mbetej në fuqi
  pavarësisht renditjes. Klasa e faqes u riemërua; i gjithë projekti u kontrollua për përplasje të
  tjera të këtij lloji.

### Shtuar
- **Pajisja e sapolidhur pyet para se të dërgojë asgjë.** Sapo lidhet, ajo vetëm *lexon* nga
  projekti - asnjë transaksion, kategori apo llogari nuk shkon lart - dhe shfaq të dyja anët të
  numëruara **store për store** - sa transaksione, sa kategori, sa llogari ka secila anë - plus sa
  përputhen dhe sa i ka vetëm njëra. Një total 209 kundër 124 nuk thotë se cila anë i ka
  transaksionet; tabela e thotë me një shikim.
  Pastaj zgjidhni: **Bashko** (projekti fiton çdo përplasje, ngarkohet vetëm ajo që projekti nuk e
  ka), **Merr nga projekti** (pajisja bëhet kopje e tij) ose **Dërgo këtë pajisje** (kjo pajisje
  mbishkruan projektin). Dy të fundit kërkojnë të shkruhet fjala - njësoj si fshirja te Cilësimet,
  sepse një prekje e rastit e mbyll një dritare, por nuk shkruan dot «DËRGO».
  <br />Derisa të përgjigjeni, shenja te shiriti i sipërm rri e verdhë dhe e thotë. Pajisjet e
  lidhura më parë nuk pyeten: ato kanë muaj që sinkronizohen dhe s'ka çfarë të vendoset.
- **Çdo rresht mban tani emrin e pajisjes që e dërgoi** (migrimi 2 i projektit tuaj: `device_id` dhe
  `device_name`). Me një email të vetëm në të gjitha pajisjet, kjo ishte e vetmja pyetje pa
  përgjigje: *cila prej tyre e bëri këtë?* Te faqja **Sinkronizimi** ndodhet lista e pajisjeve që
  kanë sinkronizuar ndonjëherë - emri, kur sinkronizoi së fundi, sa rekorde mban, sa dërgoi - dhe
  gjurma e rreshtave të fundit të shkruar, secili me pajisjen përballë. Emrin e merr vetë nga
  shfletuesi («Chrome në Android») dhe e ndryshoni kur të doni; ai ruhet vetëm në atë pajisje,
  sepse përshkruan pajisjen e jo paratë. Një projekt që ende nuk e ka ekzekutuar migrimin vazhdon
  të sinkronizohet normalisht - rreshtat thjesht shkojnë pa vulë, dhe faqja e thotë.
- **Çdo pagesë e përsëritur thotë për cilin muaj është.** Paratë rrallë lëvizin në muajin që u
  takojnë: qiraja merret një muaj përpara - ajo e paguar më 1 gusht është e shtatorit - kurse rroga
  vjen në fillim të muajit pasardhës për punën e muajit që shkoi. Ledgeri mbante vetëm datën, pra dy
  rreshta «Qera Obejkti - Mergimi» nuk të thoshin cilin muaj mbulonte secili. Tani secila pagesë ka
  një zhvendosje - muaji i kaluar, muaji i pagesës, muaji i ardhshëm ose asnjë - dhe transaksionet e
  krijuara prej saj e mbajnë muajin te përshkrimi: *Qera Obejkti - Mergimi · Shtator 2026*.
- **Faqja e sinkronizimit tregon çka ruhet aktualisht**, të dyja anët të numëruara store për store,
  me sa përputhen dhe sa i ka vetëm njëra. Deri tani thoshte «222 rreshta nga 221 rekorde», që i
  përgjigjet pyetjes «a po punon?» dhe asgjë tjetër - kur një store *është* i mangët, ai numër nuk
  të thotë cili.
- **`sql/kontrollo-dhe-pastro.sql`** - një skript për SQL Editor-in e projektit tuaj që i përgjigjet
  katër pyetjeve që tabela nuk i thotë vetë: sa mban secili store, cili sinkronizim i shkroi cilat
  rreshta dhe kur, a ka dublikata, dhe a tregon ndonjë rekord nga diçka e fshirë. Fshirja aty bëhet
  gjithmonë me `deleted = true`: një `delete` i vërtetë e zhduk rreshtin pa lënë gjurmë dhe pajisja
  që ende e mban rekordin e ngarkon sërish.

### Ndryshuar
- **«Shkarko gjithçka nga cloud» u nda në dy butona që e thonë çfarë bëjnë.** Ai buton, pavarësisht
  emrit, *edhe* ringarkonte gjithçka që mbante pajisja - pra butoni që dukej i sigurti ishte ai që
  mund të mbishkruante pajisjet e tjera. Tani janë **Merr gjithçka nga projekti** dhe **Dërgo
  gjithçka nga kjo pajisje**, secili me konfirmimin e vet, plus **Bashko me projektin** për rastin
  ku nuk humbet asgjë.
- **Asnjë `<select>` nativ nuk ka mbetur.** Kontrolli i shfletuesit është e vetmja pjesë e një
  formulari që nuk stilizohet dot: në Android hapet një listë sa gjithë ekrani me ngjyrat e
  sistemit, në iOS një rrotë poshtë, dhe një listë me 25 monedha vinte pa kërkim. Fusha e kategorisë
  e kishte hequr me kohë; tani të njëjtin kontroll e kanë edhe 26 fushat e tjera, me kërkim kur
  opsionet janë 8 a më shumë. Llogaritë vijnë me ngjyrën dhe ikonën e llojit të tyre, dhe me llojin
  si nënshkrim - dy rreshta «Raiffeisen» ku njëri është kartelë e tjetri llogari rrjedhëse janë
  pikërisht aty ku zgjedhja e gabuar të jep bilanc të gabuar.
- **Faqet marrin 96% të gjerësisë.** Bootstrap-i e ndalte `.container` te një gjerësi fikse për çdo
  breakpoint, pra kartat KPI kalonin në rresht të dytë me gjysmën e të parit bosh, kurse tabelat
  rrëshqitnin anash në një kolonë që kishte vend për të kursyer nga të dyja anët. Një rregull i
  vetëm tani, për të 14 faqet - më parë paneli e kishte të vetin te 90% e çdo faqe tjetër ishte sa
  thoshte Bootstrap-i.
- **Pasqyra PDF i përsërit totalet në fund**, kur ka më shumë se një faqe. Kush lexon deri në fund
  të faqes 3 ka para vetes rreshtin e fundit të një tabele dhe shifrat tri faqe më pas - kurse një
  pasqyrë lexohet për totalin e saj.
- **Rezultatet e butonave janë dritare, jo shirita** - te Cilësimet, te Eksporto / Importo dhe te
  Importo nga CSV. Faqja e parë kishte nevojë për `scrollIntoView` që ta tërhiqte përdoruesin lart
  te një fjali që nuk kish shkuar ta kërkonte, dëshmia më e mirë se ishte në vendin e gabuar. Pas
  një pastrimi të plotë në një pajisje të lidhur, dritarja thotë edhe çfarë të zgjidhni kur ta
  rilidhni - dhe çfarë të mos zgjidhni. Nuk preken dy raste ku shiriti është i sakti: mesazhi te
  Ndaje rri ngjitur me butonat e vet, dhe gabimet e fotove janë brenda një dritareje tashmë të
  hapur.
- **Njoftimi i kopjes te Paneli nuk thotë më se të dhënat ndodhen «vetëm në këtë shfletues»** kur
  pajisja sinkronizohet, sepse nuk është e vërtetë dhe një paralajmërim i pasaktë pushon së
  besuari. Thotë atë që mbetet e vërtetë: fotot e faturave nuk sinkronizohen fare, dhe një gabim i
  vetëm te sinkronizimi prek të dyja anët njëherësh.

## [2.2.0] - 2026-08-13

### Shtuar
- **Faqja e sinkronizimit e thotë kur projektit i mungon diçka**, dhe e riparon me një buton.
  Kontrolli i përditshëm e gjen vetë, por një ditë është shumë kur numrat në ekran tashmë nuk
  përputhen.

### Ndryshuar
- **Numrat te sinkronizimi krahasohen më në fund me njëri-tjetrin.** Deri tani rreshtat te projekti
  qëndronin pranë numrit të *transaksioneve* të pajisjes - dy gjëra të ndryshme - kështu që një
  kopje e cunguar dukej thjesht e çuditshme, jo e gabuar. Tani: sa rreshta ka projekti nga sa
  rekorde mban pajisja.
- **Paralajmërimet e faqes njoftohen në dritare**, jo vetëm në një shirit që në telefon bie poshtë
  ekranit: rekordet që mungojnë, skema e vjetruar dhe ora e serverit e panisur. Secili shfaqet një
  herë, me butonin që e rregullon brenda vetë dritares; shiriti mbetet për atë që zgjedh «Më vonë».

## [2.1.1] - 2026-08-13

### Rregulluar
- **Sinkronizimi tani e pyet vetë projektin se çfarë ka, në vend që t'i besojë asaj që mban
  mend pajisja.** Deri tani një rekord dërgohej vetëm nëse pajisja e mbante shënim si të padërguar,
  dhe ajo shënjë hiqej sapo projekti e pranonte rreshtin — pra nëse rreshti zhdukej më vonë nga
  projekti (tabela e zbrazur ose e rikrijuar te SQL Editor, një kopje e humbur), asgjë në
  aplikacion nuk mund ta vinte re: rekordi thoshte «i dërguar» dhe nuk shihej më kurrë. Një ledger
  i vërtetë mbeti kështu për ditë — 77 transaksione, 121 kategori e 5 borxhe në telefon, 60 rreshta
  te projekti, dhe *u dërguan 0* pas çdo sinkronizimi.
  <br />Një herë në ditë numërohen të dy anët; kur projekti ka më pak, merret lista e çelësave prej
  tij dhe çdo rekord që mungon shënohet sërish si i padërguar — pra ngjitet vetë në sinkronizimin e
  radhës. Data e rekordit nuk preket, pra rregullat e bashkimit mbeten po ato. Në ditën e
  zakonshme kjo kushton një kërkesë të vetme; lista e plotë merret vetëm kur numri del i shkurtër.

## [2.1.0] - 2026-08-13

### Shtuar
- **Nënkategoritë e kategorive**, një nivel i thellë: *Ushqim & Pije › Market*. Zgjidhen në një
  dritare të vetën ku kategoria kryesore i shfaq të vetat kur e prekni, kërkimi nuk kërkon shkronja
  me theks (*keste* gjen *Këste të Kartelës*), buxhetet mbi një kategori kryesore numërojnë edhe
  nënkategoritë, dhe statistikat i mbledhin te kryesorja duke e hapur ndarjen nën të. Lista e
  parazgjedhur vjen me nënkategori pothuajse për çdo kategori.
- **Migrimet e projektit Supabase**, të numëruara dhe të zbuluara nga vetë aplikacioni: projekti
  thotë ku ka arritur, aplikacioni thotë çfarë pret, dhe dallimi shfaqet me atë që mbetet për të
  ekzekutuar.
- **Treguesi i sinkronizimit** te shiriti i sipërm, me njoftime në Panel kur sesioni ka mbaruar ose
  kur projekti nuk është konfiguruar ende — bashkë me butonin që e rregullon aty për aty.
- **Ndërrimi i çelësit publik pa u shkëputur**, me çelësin e ri të provuar te projekti para se të
  ruhet.
- Vlera **për ditë** te renditjet e Statistikave.

### Rregulluar
- **Ledgeri që ekzistonte para se të lidhej sinkronizimi nuk ngjitej fare.** Rekordet e shkruara
  para se sinkronizimi të ekzistonte — dhe llogaritë e kategoritë e parazgjedhura, që i shkruan hapi
  i përmirësimit të bazës — nuk shënoheshin kurrë si të padërguara, pra rrinin në IndexedDB ndërsa
  çdo rekord i ri sinkronizohej pa problem. Tani shënohen, dhe pajisjet e prekura riparohen vetë në
  sinkronizimin e radhës.
- **Ekrani i zi kur mungon një skedar i aplikacionit.** Çdo faqe është një skedar më vete; kur një
  prej tyre nuk arrinte — cache i vjetër ndaj një deploy-i të ri — React çmontonte gjithë pemën dhe
  mbetej një faqe krejt e zezë pa rrugë kthimi. Tani cache-i i vjetruar hidhet dhe faqja
  ringarkohet vetë; kur as ajo nuk ndihmon, del një mesazh me një buton. Të dhënat nuk preken.
- **Ora e pajisjes u hoq nga sinkronizimi**: rreshtat datohen nga serveri, pra dy telefona me orë të
  pabarabarta nuk krahasohen më me njësi të ndryshme.
- Dyfishimi i pagesave automatike, dhe një sinkronizim i parë dukshëm më i shpejtë.
- Qasja sipas auditimit me axe: ngjyrat, ngarkimi, tabelat dhe lëvizja me tastierë.

### Hequr
- **Konfigurimi i projektit me *personal access token***. Ai i dërgonte skriptin Management API-së
  nga shfletuesi, e cila nuk i pranon thirrjet ndër-origjinë nga një faqe — pra dështonte te çdo
  përdorues, pasi kishte kërkuar një kredencial për gjithë llogarinë Supabase. Mbetet rruga që
  punon: një buton që hap SQL Editor-in me skriptin brenda, dhe një kontroll që pyet vetë bazën se
  çfarë u krijua.

## [2.0.0] - 2026-08-11

Versioni ku të dhënat mësuan të dalin nga shfletuesi — pa braktisur premtimin se aplikacioni nuk ka
server.

### Shtuar
- **Sinkronizimi opsional mes pajisjeve** përmes një projekti **Supabase që e zotëron vetë
  përdoruesi**: llogaria krijohet brenda atij projekti, rreshtat mbrohen nga RLS, dhe asnjë shërbim i
  FinanCarePersonal nuk i sheh. Bashkimi është «pajisja e fundit fiton, për çdo rekord».
- Dokumentimi i plotë i sinkronizimit te README: hapat, tabela dhe rregullat e bashkimit.

## [1.11.0] - 2026-08-11
### Shtuar
- Baza e sinkronizimit: konfigurimi i projektit, hyrja, dhe shkëmbimi i parë i rreshtave.

## [1.10.0] - 2026-08-08
### Shtuar
- **Llogaritësi te çdo fushë ku shkruhen para**, me veprime e kllapa dhe rezultatin që shihet ndërsa
  shkruani — sepse një faturë ka disa artikuj dhe një pagesë ndahet me dikë.

## [1.9.0] - 2026-08-04
### Shtuar
- **Faturat si foto** te transaksionet, të ruajtura vetëm në pajisje, me miniatura binare dhe
  cilësi të zgjedhshme.
- **Etiketat** te transaksionet, me filtër dhe statistikë.
- Kopje rezervë **ZIP me foto**, ruajtje e qëndrueshme dhe kufiri i hapësirës.
- Kategori të reja të parazgjedhura.

## [1.8.0] - 2026-08-01
### Shtuar
- **Leximi i ekstraktit të bankës nga CSV**, që i mban mend kategoritë e zgjedhura.
- Ecuria e bilancit dhe parashikimi i muajve që vijnë.
- Sa kushtojnë pagesat e përsëritura për një vit.
- Importimi që **bashkon** në vend që të zëvendësojë, dhe kujtesa e kopjes së fundit.

## [1.7.0] - 2026-08-01
### Shtuar
- **Shpenzimet e planifikuara** dhe limiti ditor i llogaritur nga bilanci i shpenzueshëm.
- Përsëritja e një transaksioni, njoftimet dhe krahasimi mujor.

## [1.6.1] - 2026-08-01
### Rregulluar
- Aplikacioni nuk ngec më te «Duke ngarkuar» kur baza mbahet hapur në një skedë tjetër.

## [1.6.0] - 2026-08-01
### Shtuar
- **Borxhet & Kartelat** — detyrime të mbajtura si shënim, jashtë bilancit, të ndara sipas
  drejtimit, me pagesat e përsëritura që mund të lidhen me një borxh.

## [1.5.0] - 2026-07-29
### Ndryshuar
- Ndërfaqja një hap më e vogël në telefon, faqet e gjata sjellë në përmasat e aplikacionit, dhe
  unaza e Panelit që thotë çfarë është shifra brenda saj.

## [1.4.0] - 2026-07-28
### Ndryshuar
- Pasqyra PDF hapet në një shikues në vend që të shkarkohet pa u parë, pyet për periudhën dhe
  funksionon për çdo interval më të gjatë se një muaj.
- Fshirja e të dhënave kaloi pas dy portave dhe një zone rreziku.

## [1.3.0] - 2026-07-28
### Shtuar
- **Pasqyra PDF e llogarisë**, e faqosur si ajo e bankës.
- **Transferimi i bazës mes pajisjeve me QR**, me një kod që e hap çdo aplikacion kamere.
- Puna pa internet, ndarja e bundle-it, dhe regjistrimi automatik i pagesave.

## [1.2.0] - 2026-07-28
### Shtuar
- Kategoritë e reja të parazgjedhura shkojnë edhe te bazat ekzistuese.
- Vercel Web Analytics (vetëm numri i vizitave — asnjë e dhënë financiare nuk del nga shfletuesi).

## [1.1.0] - 2026-07-28
### Shtuar
- **Modaliteti me një llogari** dhe blerjet me këste te pagesat e përsëritura.
- Shuma në monedhë të huaj dhe konfirmim pagese që mund të korrigjohet.

## [1.0.0] - 2026-07-28

Versioni i parë: ndjekës i financave personale plotësisht në anën e klientit, mbi IndexedDB, pa
backend — profili, llogaritë, kategoritë, transaksionet, buxhetet, qëllimet e kursimit dhe pagesat e
përsëritura.
