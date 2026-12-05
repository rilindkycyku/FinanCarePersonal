# FinanCarePersonal

Ndjekës i financave personale, plotësisht në anën e klientit, i ndërtuar mbi dizajnin e
[FinanCare](https://github.com/rilindkycyku/FinanCare). **Nuk ka backend** - profili, llogaritë,
kategoritë, transaksionet, buxhetet, qëllimet e kursimit dhe pagesat e përsëritura ruhen të gjitha
në shfletuesin tuaj përmes **IndexedDB**. Kjo nuk ndryshon as kur i mbani të dhënat në disa
pajisje: sinkronizimi është opsional dhe kalon përmes një projekti **Supabase që e zotëroni ju**,
jo përmes ndonjë serveri të këtij aplikacioni.

Ndërsa `financarelite` mbulon faturat për biznesin, FinanCarePersonal mbulon paranë tuaja: sa hyn,
sa shpenzohet, sa mbetet dhe sa po kursesh.

Çka ka ndryshuar në secilin version: [CHANGELOG.md](CHANGELOG.md). Numri që shihet te fundi i faqes
është ai i versionit që po mban kjo pajisje.

## Funksionet

- **Paneli** - bilanci total, hyrjet/shpenzimet e muajit, norma e kursimit ndaj objektivit tuaj,
  sa mund të shpenzoni sot, kartelat e llogarive, transaksionet e fundit, ecuria e buxheteve e
  qëllimeve, dhe pagesat që kanë arritur datën.
- **Sa mund të shpenzoj sot** - një shifër e vetme për ditën, e ndarë hapur në pjesët që e prodhojnë:
  bilanci i shpenzueshëm (kursimet dhe investimet nuk hyjnë), plus hyrjet që priten ende këtë muaj,
  minus pagesat e përsëritura të pakonfirmuara dhe shpenzimet e planifikuara që nuk janë blerë ende.
  Ajo që mbetet ndahet me ditët e mbetura të muajit, dhe sa keni shpenzuar sot zbritet nga kufiri i
  ditës. Numri matet nga fillimi i sotmes, pra një blerje e mëngjesit zë vendin e vet te dita e sotme
  në vend që t&apos;i vogëlojë të gjitha ditët e mbetura; dhe kësti apo plani që paguhet sot nuk
  numërohet dy herë, sepse ishte lënë mënjanë që në fillim.
- **Shpenzimet e Planifikuara** - çka dini se do ta blini këtë muaj por nuk e keni blerë ende (një
  frigorifer, gomat e dimrit, një dhuratë). Plani nuk është buxhet: nuk vendos kufi për një kategori,
  por rezervon vlerën e vet nga paratë e lira derisa ta blini, pra shpenzimi ditor nuk ju ofron para
  që i keni premtuar tashmë. Kur e blini, plani bëhet transaksion i vërtetë me një klikim dhe pastaj
  e lexon vlerën prej tij - nëse e korrigjoni transaksionin, plani nuk mbetet me një çmim që nuk u
  pagua kurrë. Çdo plan i takon një muaji; ata që mbeten pa u blerë nuk hyjnë vetë në muajin tjetër,
  por shfaqen veçmas dhe zhvendosen me një buton.
- **Llogaritësi te çdo fushë vlere** - vlerat rrallë vijnë të gatshme: një faturë ka disa artikuj,
  një pagesë ndahet me dikë. Prandaj çdo fushë ku shkruhen para ka pranë një buton llogaritësi që
  hap një tastierë me numra dhe veprime (`+`, `−`, `×`, `÷`, kllapa), me rezultatin që shihet
  ndërsa shkruani. Shprehja nis nga vlera që keni tashmë në fushë, dhe **Apliko** e kthen rezultatin
  aty. Në kompjuter mund të shkruhet edhe drejtpërdrejt nga tastiera: Enter aplikon, Escape mbyll
  vetëm llogaritësin.
- **Transaksionet** - hyrje, shpenzime dhe transfere, me kërkim, renditje, filtrim sipas datës e
  llojit, paginim dhe eksport në Excel. Një transfer lëviz para mes llogarive tuaja, pra nuk
  llogaritet as si hyrje as si shpenzim. Me më shumë se një llogari, rreshtat mund të shënohen me
  kutizë dhe të zhvendosen përnjëherë te një llogari tjetër - e dobishme kur një pjesë e muajit
  rezulton të mos ketë qenë kurrë e llogarisë ku u regjistrua.
- **Një faturë, disa kategori** - «Ndaje në disa kategori» te formulari: fatura e marketit prej 50 €
  bëhet 38 € *Market* dhe 12 € *Higjienë*. Ruhen si transaksione të zakonshme me të njëjtën datë,
  llogari, përshkrim dhe etiketa (dhe një `ndarjaId` të përbashkët), prandaj buxhetet, statistikat,
  raportet dhe eksportet i numërojnë pa ditur fare që ishin një faturë. Kategoria sipër merr atë që
  mbetet, në centë, që pjesët të japin gjithmonë totalin - edhe në monedhë tjetër.
- **Llogaritë** - kesh, llogari bankare, kartela krediti, kursime, investime, kredi. Bilanci
  llogaritet gjithmonë nga bilanci fillestar plus transaksionet, kurse llogaritë e vjetra
  arkivohen pa u fshirë historiku. Butoni i barazimit pyet sa ka vërtet llogaria dhe e shënon
  diferencën si transaksion nën kategorinë *«Barazim i Bilancit»* - bilanci nuk shkruhet kurrë
  drejtpërdrejt, prandaj çdo korrigjim mbetet i dukshëm dhe i gjurmueshëm.
- **Modaliteti me një llogari** (Cilësimet → Llogaritë, ose vetë faqja Llogaritë) - nëse nuk doni
  kesh e bankë veç e veç, aktivizoni çelësin dhe gjithçka shkon te një llogari e vetme kryesore:
  llogaritë ekzistuese bashkohen në të (bilancet fillestare mblidhen, transaksionet, pagesat e
  përsëritura dhe qëllimet zhvendosen), dhe formularët nuk pyesin më për llogarinë.
- **Borxhet & Kartelat** - kartelat e kreditit, kreditë, blerjet me këste, borxhet te dikush dhe
  huatë e dhëna, të mbajtura **vetëm si shënim**: nuk hyjnë në Bilancin Total, as në hyrjet,
  shpenzimet apo statistikat e muajit, pra një kartelë me 900 € të pashlyera nuk e nxin bilancin
  tuaj. Faqja ndahet në dy pjesë sipas drejtimit - **Borxhet e Mia** (sa u keni borxh) dhe **Më Kanë
  Borxh** (paratë që ua keni dhënë të tjerëve), ku gjithçka funksionon anasjelltas: kur dikush ju
  kthen një pjesë, shuma e mbetur zbret dhe llogaria juaj *shtohet* në vend që të zbritet. Çdo borxh
  ka rreshtat e vet - një *pagesë* e zbret dhe një *shtesë* (blerje e re me kartelë, kamatë, tarifë)
  e rrit - me ecuri, afat dhe arkivim. Pagesa mbetet vetëm shënim, përveç kur e shënjoni
  <em>&laquo;Zbrite edhe nga llogaria&raquo;</em>: atëherë krijohet edhe një transaksion i vërtetë,
  sepse ato para dolën vërtet nga banka.
  <br />**Hua e dhënë nga llogaria:** e njëjta shenjë ekziston edhe kur jepni para - te hua e re dhe
  te «Shtesë» për dikë që e keni tashmë në listë (edhe në arkivë). Paratë dalin nga llogaria si
  **shpenzim mujor**: nuk hyjnë te «Shpenzuar sot», por limiti ditor zvogëlohet për ditët e mbetura
  të muajit; kur kthehen, «Kthim»-i i sjell sërish si hyrje. E njëjta gjë bëhet edhe nga vetë
  formulari i transaksionit (**«Hua / borxh me dikë»**): shkruhet emri i personit, dhe nëse ai
  ekziston tashmë te Borxhet aplikacioni pyet a është i njëjti, që të mos krijohet dy herë.
  <br />**Ditor apo mujor:** çdo shpenzim mund të jetë *mujor* - del nga bilanci, por ndahet mbi ditët e
  mbetura në vend që ta prishë limitin e sotëm. Pagesat e borxheve dhe barazimet kur mungojnë para vijnë
  vetë si mujore, dhe një kategori (p.sh. Karburant, Veshje) mund të shënohet **«Shpenzimet e reja janë
  mujore»**, që kutia të vijë e shënuar te çdo shpenzim i ri në të - edhe nga importi CSV, grupet dhe
  faturat e ndara. Te Transaksionet disa rreshta të zgjedhur bëhen mujore ose ditore njëherësh.
  <br />**Këstet:** te një kartelë me këste çdo blerje («Shtesë») ka numrin e vet të kësteve, dhe nën
  borxh del kësti i këtij muaji - shuma e blerjeve që janë ende duke u paguar, secila veç e veç - sa
  është paguar prej tij dhe kur bie kësti i fundit. Te kreditë shkruhet një **kësti mujor** i vetëm,
  dhe faqja tregon a është paguar ky muaj dhe kur mbyllet kredia.
  <br />**Limiti dhe afati i pagesës:** një kartelë mund të mbajë **limitin** (p.sh. 1000 €) dhe
  **ditën e pagesës** çdo muaj (p.sh. 15). Nën të dalin atëherë tri shifra, si te pasqyra e bankës:
  sa keni **në dispozicion** për të shpenzuar, sa keni **për të paguar** deri më atë ditë (shuma e
  kësteve të muajit, që është vetë shuma minimale e bankës) me ditët që kanë mbetur, dhe **borxhin
  gjithsej**. Një kartelë me limit mund të nisë pa asnjë borxh dhe nuk «mbyllet» kur shlyhet - limiti
  vetëm lirohet. Dita e pagesës vlen edhe për kreditë dhe borxhet me këst mujor.
  <br />Çdo borxh mban edhe **normën vjetore të kamatës** (opsionale, shkruhet si në kontratë).
  Me të, ritmi më poshtë e ndan pagesën në dysh - sa e zbret borxhin dhe sa shkon te kamata - dhe e
  thotë rastin që nuk duket me sy: një pagesë më e vogël se kamata e muajit nuk e zvogëlon borxhin
  fare. Parashikimi llogaritet si te banka, me kamatën që i shtohet asaj që mbetet.
  <br />Nën çdo borxh të hapur qëndron **ritmi i shlyerjes**, nxjerrë nga historiku i vetë atij
  shënimi: sa po paguhet mesatarisht në muaj dhe rreth kur mbyllet me atë ritëm - dhe kur ajo datë e
  kalon afatin e rënë dakord, rreshti e thotë me kohë që afati nuk arrihet dhe **sa duhet paguar në
  muaj** që të arrihet. Mesatarja matet mbi
  muajt që ka zgjatur pagesa (jo mbi numrin e pagesave), dhe muajt pa asnjë pagesë numërohen deri
  sot, sepse pikërisht ata e largojnë fundin. Shuma e këtyre ritmeve është **Ritmi Mujor** sipër
  faqes: sa marrin borxhet aktive nga një muaj i zakonshëm.
  <br />Me më shumë se një borxh të hapur del edhe **«Çfarë të paguhet e para»**, me dy renditje:
  *kamata më e lartë e para* (kushton më pak gjithsej) ose *shuma më e vogël e para* (mbyll një
  borxh më shpejt). Të dyja janë përgjigje të sakta për pyetje të ndryshme, prandaj zgjidhen - dhe
  nën to shkruhet sa kushton gjithë grupi vetëm për të qëndruar në vend. Të dy anët mbahen në hap - heqja e shënjimit ose fshirja e
  rreshtit e heq edhe transaksionin.
  <br />Një pagesë e përsëritur mund të **lidhet me një borxh** (fusha *Zbrit nga një borxh*): kësti
  mujor i një kartele bonus ose i një kredie e ul borxhin vetë sa herë e konfirmoni, pa e shënuar dy
  herë. Lista e borxheve filtrohet sipas drejtimit - një shpenzim i përsëritur lidhet me borxhet
  tuaja, një hyrje e përsëritur me ato që ju kanë borxh. Borxhi zbritet me vlerën që u pagua
  vërtet, jo me atë të planifikuar, pra bonuset e zbritura nga kësti reflektohen saktë; dhe kjo
  vlen njësoj kur konfirmoni një pagesë të vetme apo të gjitha përnjëherë.
- **Grupet** - shpenzime të përbashkëta si te Splitwise: udhëtime, banesë, darka me shokët. Kush
  pagoi çdo faturë dhe si ndahet (barabartë, me pjesë ose me shuma të sakta), sa ju ka borxh secili
  ose sa i keni ju, dhe borxhet mes të tjerëve të përmbledhura në sa më pak pagesa. **«Kalo te
  Borxhet»** e çon pjesën tuaj te **Borxhet & Kartelat** si *Hua e Dhënë* ose *Borxh Personal* -
  herën tjetër vetëm diferencën e re - ku kthimet regjistrohen si zakonisht. Fatura që e paguani ju
  mund të regjistrohet edhe si shpenzim në llogari.
- **Makina** - te një mbushje karburanti shkruani litrat (ose çmimin për litër) dhe kilometrat që nga
  mbushja e fundit; faqja tregon konsumin në L/100 km, koston për 100 km, dhe gjithçka tjetër që merr
  makina (servis, parkim, sigurim, garazh) muaj pas muaji. Mbushjet janë transaksione të zakonshme.
- **Udhëtimet** - një udhëtim është një etiketë me data, me monedhën e vendit dhe një buxhet nëse doni.
  Gjatë ditëve të tij çdo shpenzim i ri hapet me etiketën e udhëtimit dhe në monedhën e vendit; paneli
  tregon koston, sa mbetet nga buxheti dhe sa mund të shpenzoni në ditë deri në kthim. Faqja e udhëtimit
  e ndan koston dita pas dite dhe sipas nënkategorive, i mban biletat e blera më parë jashtë mesatares
  ditore, dhe «Etiketo ditët e udhëtimit» i gjen shpenzimet e atyre ditëve që mbetën pa etiketë
  (pagesat e përsëritura si qiraja nuk zgjidhen vetë). Si grupet, udhëtimi nuk prek asnjë bilanc.
- **Vendet** - vendndodhja opsionale e një transaksioni, e marrë vetëm kur shtypni butonin, me emrin
  që i vini vetë (vizita e radhës aty e merr vetë). Faqja **Vendet** i bashkon pikat në vende, me
  shpenzimet e secilit, dhe i riemërton; lidhja «Hap në hartë» ju çon te Google Maps vetëm kur e
  prekni - aplikacioni nuk ngarkon harta dhe nuk kërkon adresa askund.
- **Kategoritë & nënkategoritë** - kategori të veçanta për hyrje dhe shpenzime, me ngjyrë e ikonë,
  dhe me numërimin e përdorimit real të secilës. Çdo kategori mund të ketë **nënkategori** - p.sh.
  *Ushqim & Pije › Market*, *› Furra*, *› Pije & Ujë*, ose *Kafe & Restorant › Kafe*, *› Drekë në
  Punë*, *› Fast Food* - që i përgjigjen pyetjes që lista e sheshtë nuk e mbulonte: ishte market,
  drekë në punë apo restorant? Lista e parazgjedhur vjen me **203 nënkategori te 40 kategori
  kryesore** - ushqimi i ndarë deri te bulmeti dhe të ngrirat, karburanti deri te benzina, nafta,
  gazi e rikarikimi elektrik, riparimet deri te hidrauliku, elektricisti dhe bojaxhiu, fatura sipas
  llojit, udhëtimi i ndarë në bileta, fjetje e transferë deri te plazhi, kafeja në pushime,
  karburanti i rrugës e autostrada, sigurimet një nga një - dhe e njëjta gjë
  vlen edhe për hyrjet, ku *Rroga* ndahet në pagë bazë, orë shtesë, shujta & transport, pagesa të
  prapambetura, pushime e pagesë të 13-të, që të dallohet muaji i zakonshëm nga ai që kishte diçka
  mbi të. Përjashtim bëjnë vetëm ato ku ndarja nuk do të shtonte asgjë (*Këste të Kartelës*,
  *Shpenzime të Tjera*, *Hyrje të Tjera* dhe *Barazimi*). Lista mbetet **një nivel e thellë** me qëllim; një nivel i tretë nuk
  shton përgjigje të re, vetëm punë arkivimi. Në formularë kategoria zgjidhet me një **dritare të
  vetën, jo me listën e shfletuesit**: hapet vetëm me kategoritë kryesore, dhe ajo që ka nënkategori
  i *shfaq* ato kur e prekni - pra nuk shkarrisni dot mbi pesëdhjetë rreshta për të gjetur
  *Veteriner*. Brenda grupit kategoria kryesore mbetet e zgjedhshme si *«(në përgjithësi)»* -
  *«diku te ushqimi, nuk po e ndaj»* është përgjigje e vërtetë. Kutia e kërkimit i pret të dyja
  nivelet përnjëherë dhe nuk kërkon as shkronjat me theks: *keste* gjen *Këste të Kartelës*.
  Statistikat i mbledhin nënkategoritë te kategoria kryesore dhe e hapin ndarjen nën të, prandaj
  pjesët vazhdojnë të mblidhen sa muaji. Kur fshihet një kategori kryesore, nënkategoritë e saj nuk
  fshihen bashkë me të - ngrihen në kategori kryesore, sepse kanë transaksionet e veta.
  <br />Mes tyre ka edhe një kategori që nuk është shpenzim i vërtetë: **«Barazim i Bilancit»**,
  e njëjta te hyrjet dhe te shpenzimet. Është vendi ku shkon diferenca kur në fund të muajit bilanci
  i aplikacionit nuk përputhet me atë të llogarisë - diçka e paguar me para në dorë që mbeti pa u
  shënuar, ose një hyrje e harruar. Pa të, ajo diferencë ose bëhet «Shpenzim tjetër» dhe e gënjen
  statistikën, ose nuk shënohet dhe bartet në muajin pasardhës.
  <br />Një kategori që nuk përdoret më - abonimi që mbaroi, dyqani që u mbyll - **arkivohet** në
  vend që të fshihet: transaksionet e saj mbeten aty ku janë dhe statistikat e muajve të kaluar nuk
  ndryshojnë, thjesht nuk ju dilet më përpara nëpër formularë. Një kategori kryesore i merr
  nënkategoritë e veta me vete. Te faqja Kategoritë një çelës i kthen në pamje, dhe te dritarja e
  zgjedhjes butoni *«Shfaq edhe N kategori të arkivuara»* i sjell kur po rregulloni një transaksion
  të vjetër - kategoria që mban një transaksion shfaqet gjithmonë te formulari i tij, e arkivuar apo
  jo, që një ruajtje e radhës të mos e lërë atë «Pa kategori». Një buxhet i vendosur mbi një
  kategori të arkivuar vazhdon të masë çdo gjë që bie ende aty, dhe rreshti i tij e thotë se
  kategoria është arkivuar.
- **Buxhetet** - kufi mujor shpenzimi për kategori, me ecuri, sinjalizim kur teprohet, lëvizje nga
  muaji në muaj dhe mundësi që një buxhet të vlejë vetëm për një muaj të caktuar. Një buxhet mbi një
  kategori kryesore numëron edhe nënkategoritë e saj, pra *200 € për Ushqim & Pije* mat marketin,
  furrën dhe pijet bashkë; një buxhet mbi një nënkategori mat vetëm atë.
- **Qëllimet e Kursimit** - synimi, afati, ecuria dhe kontributet. Një kontribut është transfer i
  vërtetë në llogarinë e kursimit, i etiketuar me qëllimin, pra paraja dhe ecuria janë e njëjta
  e dhënë.
- **Pagesat e Përsëritura** - qira, abonime, rroga dhe blerjet me këste. Skedulimi nuk regjistron
  vetë asgjë: kur vjen data, ju e konfirmoni dhe krijohet transaksioni (duke kapërcyer edhe rastet e
  mbetura pas). Konfirmimi mund të bëhet edhe **para datës**, sepse ashtu paguhet shpesh - qiraja e
  datës 1 merret ditët e fundit të muajit paraprak: transaksioni merr ditën kur lëvizën vërtet
  paratë, kurse muaji i mbuluar dhe hapi i skedulës mbeten ata të datës së planifikuar. Secila mund të thotë edhe **për cilin muaj është**, sepse paratë rrallë lëvizin në
  muajin që u takojnë: qiraja merret një muaj përpara, rroga vjen në fillim të muajit pasardhës për
  punën e muajit që shkoi. Kur e caktoni, transaksioni e mban muajin te përshkrimi - *Qera Obejkti -
  Mergimi · Shtator 2026* - pra dy rreshta me të njëjtin emër nuk ngatërrohen më, dhe një çelës te
  Cilësimet (i fikur si parazgjedhje) i vë ato muaj në punë: hyrjet dhe shpenzimet e muajit te
  Paneli, Statistikat dhe Viti numërohen te muaji që pagesa mbulon. Bilanci, parashikimi, limiti
  ditor dhe buxhetet ndjekin gjithmonë ditën reale, sepse ato flasin për para që i keni ose jo. Për një blerje me këste mjafton numri i kësteve - data e përfundimit llogaritet vetë
  dhe pagesa ndalet pas kësti të fundit. Një kartelë paguhet një herë në muaj, jo këst për këst:
  konfirmimi hap një dritare që mbledh të gjitha këstet e asaj kartele që kanë arritur datën, i
  regjistron të gjitha me një datë të vetme pagese (zgjeroni datën për të përfshirë edhe këstet që
  bien më vonë atë muaj), tregon ecurinë e çdo plani (kësti 3/6) dhe totalin që del nga llogaria.
  Çdo rresht ka fushën <em>Shto / Zbrit</em> - p.sh. −7.50 kur bonuset zbriten nga pagesa minimale
  ose +25 kur bie tarifa vjetore e kartelës - pa e prishur vlerën e planifikuar të skedulës.
- **Faturat si foto** - çdo transaksioni mund t&apos;i bashkëngjiten fotot e faturës ose të kuponit,
  nga galeria e telefonit ose drejtpërdrejt nga kamera. Meqë nuk ka server, fotoja përpunohet vetë
  në shfletues përpara se të ruhet: kthehet në pozicionin e duhur (rrotullimi EXIF i një fotoje me
  telefon), zvogëlohet dhe rikodohet në WebP (ose JPEG, kur shfletuesi nuk e kodon dot WebP-në) -
  një foto 2,3 MB e një fature zë rreth 130 KB, dhe rreth 76 KB me cilësinë kursyese. Gjithçka
  ruhet **binare**, edhe miniaturat, pra asnjë byte nuk shpenzohet për base64. Cilësia zgjidhet te
  **Cilësimet** (E lartë 2000px / Normale 1600px / Kursim hapësire 1200px); ajo vlen për fotot e
  reja, kurse butoni *Ngjesh fotot ekzistuese* te faqja Eksporto / Importo i rikodon edhe ato që i
  keni ruajtur më parë. Fotot shtohen kur regjistrohet transaksioni ose më vonë, nga ikona e
  kapëses te rreshti i tij, dhe hapen brenda aplikacionit me zmadhim e shkarkim. Ndryshimet ruhen
  vetëm kur konfirmohet formulari, pra mbyllja e dritares nuk prek asgjë; fshirja e transaksionit i
  merr me vete edhe fotot e tij. Me sinkronizimin e lidhur, çelësi **«Sinkronizo edhe fotot e
  faturave»** i çon ato edhe në pajisjet e tjera, përmes Storage të projektit tuaj Supabase.
- **Monedhë tjetër për një shpenzim** - një abonim që faturohet në $ ndërsa profili juaj është në €:
  shkruani vlerën e faturës, monedhën dhe kursin - ruhet vlera e kthyer në monedhën tuaj (vlera
  origjinale mbahet për krahasim me ekstraktin e kartelës). Kursi i fundit për çdo monedhë mbahet
  mend, sepse aplikacioni nuk ka backend për t'i marrë kurset vetë.
- **Statistikat** - katër pamje për periudhën e zgjedhur, që rrëshqitja të mos jetë çmimi i
  përgjigjes. **Përmbledhje**: shifrat kryesore, bilanci ndër muaj me parashikimin, hyrje kundrejt
  shpenzimeve për 6 muajt e fundit dhe bilanci mujor. **Kategoritë**: unaza e ndarjes, renditja me
  nënkategoritë e hapura nën secilën, etiketat dhe krahasimi me muajin e kaluar. **Ritmi**: shuma e
  mbledhur ditë pas dite përballë të njëjtës pjesë të periudhës së kaluar, mesatarja për çdo ditë
  të javës (jo shuma - një muaj mban pesë të shtuna dhe katër të marta po aq shpesh), kalendari i
  muajit i ngjyrosur sipas asaj që doli, ndarja sipas madhësisë së blerjes dhe 5 shpenzimet më të
  mëdha. **Llogaritë** (kur ka më shumë se një): aktiviteti dhe transferet. Pamja e hapur qëndron
  te adresa.
- **Detajet e një zëri** - çdo kategori, nënkategori ose etiketë te Statistikat hapet me një
  prekje. Sipër: gjithsej, mesatarja ditore, sa ishte i njëjti zë periudhën e kaluar, dhe - kur
  periudha është një muaj dhe kategoria ka buxhet - sa prej tij është shpenzuar. Pastaj tri pamje:
  **Ditët** (kalendari i muajit i ngjyrosur vetëm nga ai zë dhe ditët një nga një, ku secila hapet
  te blerjet që e bënë, me përshkrimin, llogarinë dhe etiketat), **Ndarja** (nënkategoritë ose
  kategoritë, etiketat, llogaritë, madhësia e blerjeve) dhe **Ritmi** (ecuria përballë periudhës së
  kaluar, ditët e javës, gjashtë muajt e fundit të atij zëri - i vetmi panel që nuk e ndjek
  periudhën). «Hapi te transaksionet» i çon po ato rreshta te lista ku mund të ndryshohen. Zëri i
  hapur rri te adresa, prandaj butoni i kthimit e mbyll dhe një ndarje e caktuar mund të dërgohet
  si lidhje. Të njëjtat rreshta hapen edhe nga unaza e ndarjes, nga paneli i shpenzimeve dhe nga
  rreshtat e buxheteve në ballinë, nga renditja e faqes së Vitit dhe nga kartat e buxheteve - por
  vetëm aty ku periudha mund të thuhet me ndershmëri (një buxhet i një muaji të largët ose një vit i
  shkuar mbetet rresht i thjeshtë).
- **Pasqyra e një llogarie** - rreshtat te Statistikat › Llogaritë hapen si pasqyrë e jo si ndarje
  shpenzimesh: bilanci i hapjes (aty ku e la periudha e kaluar), hyrjet, daljet, ndryshimi, dhe
  ditët një nga një me bilancin që mbylli secila, ku çdo ditë hapet te lëvizjet e veta me shenjë.
  Transferet numërohen këtu plotësisht - ato janë çka e lëvizi llogarinë, edhe pse për ditarin nuk
  janë as hyrje as shpenzim. Pastaj për çka u paguan me të, çka hyri, etiketat, transferet veçmas,
  dhe ku ka qenë bilanci i saj gjashtë muajt e fundit. Hapet edhe nga butoni te çdo kartë e faqes
  së Llogarive.
- **Bilanci ndër muaj dhe parashikimi** - një vijë e vetme: muajt e kaluar me vijë të plotë, muajt
  që vijnë me vijë të ndërprerë. Parashikimi nuk supozon asgjë nga mesatarja e së kaluarës - ecën
  ditë për ditë mbi atë që dihet tashmë (transaksionet me datë të ardhshme, këstet e pagesat e
  përsëritura ende të pakonfirmuara, planet e pablera), prandaj çdo shifër kontrollohet rresht për
  rresht. Veç mbylljes së muajit tregohet edhe **pika më e ulët** dhe dita kur bilanci do të binte
  nën zero: një muaj mund të mbyllet mirë e prapë të kalojë nga një e mërkurë pa para.
- **Kostoja vjetore e pagesave të përsëritura** - sa kushtojnë abonimet, qiraja dhe këstet për 12
  muajt e ardhshëm, të renditura nga më e shtrenjta. Numërohen pagesat që bien vërtet brenda
  dritares, jo frekuenca e shumëzuar: një plan me tri këste të mbetura kushton tri këste dhe një
  pagesë e pauzuar nuk kushton asgjë.
- **Importim nga ekstrakti i bankës (CSV)** - zgjidhni skedarin dhe aplikacioni gjen vetë ndarësin,
  kolonat, formatin e datës dhe atë të vlerës (`1.234,56` apo `1,234.56`, minusi para, prapa ose në
  kllapa, një kolonë me shenjë apo dy kolona debit/kredit) - dhe ju i korrigjoni të gjitha. Lëvizjet
  që i keni tashmë shënohen si dublikatë dhe lihen jashtë; rreshtat që nuk lexohen dot shfaqen me
  arsyen, sepse një rresht i fshehur është para që s'do t'i vinit re kurrë. Asgjë nuk regjistrohet
  para butonit të fundit.
- **Kujtesa e kategorive** - çdo transaksion me përshkrim e kategori i mëson aplikacionit çiftin, dhe
  herën tjetër kategoria plotësohet vetë - te formulari i zakonshëm dhe te importimi i një ekstrakti
  të tërë. Rregulla ngushtohet vetë te fjalët që përsëriten: pas «SPAR PRISHTINE» dhe «SPAR FUSHË
  KOSOVË» mbetet thjesht «spar», i cili njeh edhe një degë të re. Rregullat shihen dhe fshihen te
  Cilësimet.
- **Eksporto / Importo** - tri formate: një **arkiv ZIP** me gjithçka (të dhënat në `backup.json`
  dhe fotot si skedarë të veçantë brenda tij), një **JSON** vetëm me librin e llogarive, dhe një
  **Excel** me transaksionet. Importi i pranon të dyja, ZIP-in dhe JSON-in, i dalluar sipas bajtëve
  të parë të skedarit e jo sipas emrit, dhe të dyja sjelljet vlejnë për të dyja: **zëvendëso** e
  kthen bazën saktësisht siç ishte në skedar, **bashko** shton vetëm rreshtat që mungojnë e nuk prek
  asgjë ekzistuese - pra një kopje e vjetër e hapur gabimisht nuk fshin punën e muajve të fundit.
  Data e kopjes së fundit mbahet mend dhe kur ajo ka mbetur pas njoftimi rri i ngulitur te kjo faqe
  - te të dyja gjysmat e saj, Sinkronizimi dhe Eksporto / Importo - i matur me sa
  transaksione janë shtuar që atëherë, sepse dy javë pa regjistruar asgjë nuk janë i njëjti rrezik
  me dy javë punë. ZIP-i është ai që duhet mbajtur kur ka foto: fotot hyjnë ashtu siç janë ruajtur,
  ndërsa në JSON do të duhej t'i koduar në base64 - një vit faturash bëhet një varg 222 MB që një
  telefon nuk e mban dot në memorie, kurse i njëjti arkiv ZIP zë 163 MB dhe krijohet pa e rritur
  memorien fare. Faqja tregon edhe sa hapësirë zënë fotot, sa i ka lënë në dispozicion shfletuesi,
  dhe paralajmëron kur i afrohet fundit.
  <br />Ndërsa punojnë, këto veprime **e bllokojnë ekranin**: ndërtimi i një arkivi me fotot e një
  viti, importimi i një kopjeje ose rikodimi i çdo fotoje zgjat sekonda në telefon - mjaft sa faqja
  të duket e ngrirë, të preket sërish dhe eksporti të nisë dy herë, ose të dilet prej saj në mes të
  një importi që e lë bazën përgjysmë. Aty ku puna di ta numërojë veten (ngjeshja e fotove) shfaqet
  edhe ecuria.

- **Pasqyrë PDF** - e ndërtuar si pasqyra e bankës, për një periudhë (ky muaj, muaji i kaluar, ky
  vit, gjithë historiku) dhe opsionalisht për një llogari të vetme. Kolona kryesore ndahet në
  seksione sipas asaj që bënë paratë - hyrjet, blerjet, blerjet me këste (me numrin e kësti, p.sh.
  3/6) dhe transferet - secili me totalin e vet; kolona anësore mban të dhënat, përmbledhjen e
  periudhës me bilancin përfundimtar, një unazë me kategoritë kryesore (të tjerat mblidhen në një
  fetë të vetme) dhe shumën që mbetet me këste. Seksionet me dhjetëra rreshta vazhdojnë në faqet
  pasuese me titullin dhe kokën e tabelës të përsëritur.
  <br />Fotot e faturave hyjnë në JSON të koduara në base64, prandaj kanë çelësin e vet: hiqeni kur
  doni vetëm librin e llogarive dhe jo dhjetëra megabajt fotografi. Faqja tregon edhe sa hapësirë
  zënë fotot dhe sa i ka lënë në dispozicion shfletuesi.
- **Sinkronizimi mes pajisjeve (opsional)** - telefoni dhe kompjuteri me të njëjtat të dhëna, pa
  një server në mes. Ju krijoni një projekt **Supabase tuajin** (plani falas mjafton), ekzekutoni
  një skript SQL që faqja **Sinkronizimi** jua jep të gatshëm - një tabelë e vetme dhe rregulli RLS
  që lejon vetëm llogarinë tuaj - dhe vendosni adresën e projektit me çelësin publik *publishable*. Nga
  aty çdo pajisje hyn me të njëjtin email e fjalëkalim, të krijuar brenda projektit tuaj.
  <br />Sinkronizimi bëhet vetë (kur hapet aplikacioni, pak sekonda pas çdo ndryshimi, kur ktheheni
  te skeda dhe kur pajisja kthehet online) ose vetëm me buton, sipas një çelësi te vetë faqja. Çdo
  ndryshim i bërë këtu qëndron i shënuar derisa të pranohet nga cloud-i, dhe orën e rreshtave e
  vendos serveri - pra fiton pajisja e fundit që sinkronizohet, edhe kur ora e telefonit është e
  gabuar. Fshirjet udhëtojnë si shënime varri, pra një transaksion i fshirë në telefon nuk
  rikthehet nga kompjuteri. Shkon vetëm ajo që
  ndryshoi që nga hera e fundit, jo e gjithë baza. Fotot e faturave sinkronizohen vetëm me çelësin e
  tyre, përmes një bucket-i privat të Storage; pa të, për ato mbetet arkivi ZIP. Çelësi *service_role* refuzohet me vetëdije: ai anashkalon rregullat e sigurisë dhe
  nuk ka pse të ndodhet kurrë në një shfletues. Hapat, forma e tabelës dhe kufizimet janë te
  seksioni [Sinkronizimi mes pajisjeve](#sinkronizimi-mes-pajisjeve).
- **Raportet** - faqja që i hap të katër raportet (java, muaji, tremujori, viti) brenda aplikacionit,
  për çdo periudhë, pa asnjë konfigurim: i njëjti raport që mund t'ju vijë me email, i llogaritur në
  pajisjen tuaj. Shkarkohet si PDF, printohet, ose - kur keni lidhur projektin - dërgohet me email.
  Raportet përmbajnë edhe udhëtimet që ranë në periudhë, secili me koston dhe buxhetin e vet, dhe
  krahasimin me periudhën e kaluar nën secilën shifër të kreut; kur keni objektiv kursimi, periudha
  matet ndaj tij. Pasqyra PDF që u shtohet emaileve ngjeshet (~70 kB për një muaj) dhe titullohet
  sipas periudhës - edhe për javën e tremujorin.
- **Kuponi fiskal i ATK-së (opsional)** - te **Paneli** dhe te **Transaksionet**, butoni **«Kupon fiskal»** e
  regjistron një faturë te ATK si kuponin tuaj, me kodin QR të saj: me kamerë (edhe në iPhone, ku
  shfletuesi s'ka lexues të vetin dhe kodi lexohet nga `jsqr`), nga një foto, ose duke ngjitur
  tekstin. ATK kthen dyqanin, datën, totalin dhe TVSH-në, dhe **«Ruaje si shpenzim»** hap formularin
  me to të plotësuara; një kupon që është ruajtur njëherë njihet dhe nuk ruhet dy herë. Pasi ATK nuk
  u përgjigjet kërkesave nga shfletuesi, thirrja kalon përmes një funksioni të vogël në projektin tuaj
  Supabase (`supabase/functions/kuponi`), që vetëm e përcjell - pa sekrete, me *Verify JWT* të ndezur.
- **Raportet me email (opsionale)** - katër raporte, secili me çelësin e vet: **javor**, **mujor**,
  **tremujor** dhe **vjetor**. Sa herë mbyllet një periudhë, hera e parë që hapet aplikacioni pas saj
  dërgon me email pasqyrën e asaj periudhe - shifrat kryesore, grafikët e periudhës (ditët e javës,
  javët e muajit, muajt e tremujorit apo të vitit), ku shkuan paratë sipas kategorive dhe sipas
  etiketave tuaja, shpenzimi më i madh i asaj periudhe dhe sa mbeti nga çfarë hyri. Mujori mban edhe
  buxhetet që u mbushën, qëllimet e kursimit (sa hyri këtë muaj, sa mbetet, sa duhet në muaj deri te
  afati) dhe borxhet që janë ende hapur - këto të fundit vetëm si raportim: shënimet mbeten jashtë
  çdo bilanci, si gjithmonë.
  Muaji, tremujori dhe viti e mbajnë të bashkëngjitur edhe pasqyrën e plotë PDF; javori vjen i
  shkurtër me qëllim - shtatë ditët, shpenzimi më i madh dhe pagesat që vijnë brenda javës tjetër.
  Secili raport e ka çelësin e vet të bashkëngjitjes, pra pasqyra i shtohet edhe javorit ose i hiqet
  muajit, sipas asaj që doni të gjeni në kuti postare. Një raport që nuk arrin të dërgohet provohet
  sërish (pas 6 orësh, e pas pesë provash një herë në ditë), dhe **Paneli** e tregon me arsyen dhe me
  butonin «Provo sërish».
  <br />**Nëse një raport vonon**, kjo është arsyeja dhe ajo është me qëllim: nuk ka orar që i nis
  vetë, sepse nuk ka server - një shfletues i mbyllur nuk ekzekuton asgjë - prandaj *hera e parë që
  hapet aplikacioni* është vetë orari. Kur një periudhë ka mbyllur dhe emaili s'ka dalë, kartela e
  raporteve e thotë me një rresht të vetin se cili raport pret, dhe **Dërgo tani** e niset atypëraty.
  Kur aplikacioni hapet pa internet, provohet vetë sapo lidhja kthehet.
  Grafikët janë tabela me ngjyra, jo figura, prandaj emaili hapet i plotë edhe kur klienti i
  bllokon figurat. E vetmja figurë është logoja te koka, dhe ajo merret nga vetë faqja ku e keni
  ngritur aplikacionin - jo nga një server i jashtëm; kur nuk ngarkohet, në vend të saj shfaqet
  emri i shkruar, ashtu si më parë.
  <br />Nuk ka server tonin as këtu: emaili niset nga një funksion i vogël te **projekti juaj i
  Supabase-it**, me çelësin tuaj të [Resend](https://resend.com). Dërguesi zgjidhet te Cilësimet:
  bosh do të thotë adresa e parazgjedhur e Resend-it, që shkruan vetëm te llogaria juaj, kurse me
  një domen tuajin të verifikuar te Resend raportet nisen nga adresa juaj dhe shkojnë kudo. Kodi i funksionit jepet i gatshëm
  te Cilësimet dhe instalohet një herë të vetme për të katër raportet. Cila pajisje e dërgon
  vendoset te vetë projekti - një rresht shënjues që merret nga e para që arrin - pra tre pajisje
  nuk dërgojnë tre kopje të së njëjtës periudhë.
- **Udhëzuesi** - një faqe me nga një skedë për secilën faqe të aplikacionit: çfarë bën, hapat me
  radhë dhe ato pak gjëra që ia vlen të dihen para se të preket diçka (një plan nuk është buxhet;
  një borxh nuk e prek bilancin; asgjë nuk regjistrohet derisa të shtypet butoni i fundit te
  importimi). Kutia e kërkimit i lexon edhe hapat, jo vetëm titujt, prandaj *dublikat* ose *kursi*
  gjejnë faqen edhe kur nuk dihet se cila është. Çdo skedë ka adresën e vet - `/udhezuesi/buxhetet`
  - dhe te koka e çdo faqeje ndodhet lidhja **«Si përdoret»**, e cila hap pikërisht udhëzimin e asaj
  faqeje: pyetja lind aty ku dikush ka ngecur, jo te një zë menuje larg saj.
- **Tema e errët / e bardhë**, me tri zgjedhje te Cilësimet → Pamja: *sipas pajisjes* (parazgjedhja
  - ndjek atë që kërkon vetë telefoni ose kompjuteri, edhe kur ai ndërron vetë në mbrëmje), *e errët*
  ose *e bardhë* të ngulitura. Dizajn responsiv për telefon, dhe monedhë e konfigurueshme.

## Konfigurimi

```bash
npm install
npm run dev      # zhvillim
npm run build    # ndërtim për produksion
npm run preview  # shiko ndërtimin
npm run lint
npm test         # testet e llogaritjeve (vitest)
```

Llogaritjet financiare mbulohen me teste në `src/lib/finance.test.js` dhe `src/lib/csv.test.js`,
dhe rregullat e bashkimit të sinkronizimit në `src/lib/sinkronizimi.test.js` -
funksione të pastra, pa shfletues e pa bazë të dhënash, ku çdo gjë që varet nga koha e merr "sot"
si argument.

Aplikacioni është SPA i pastër - `vercel.json` e drejton çdo rrugë te `index.html`, pra mund të
publikohet si faqe statike kudo.

## Të dhënat & privatësia

Të gjitha të dhënat ndodhen **vetëm** në IndexedDB të shfletuesit tuaj (`financarepersonal`),
përfshirë fotot e faturave - asnjë foto nuk ngarkohet askund, përveç te projekti juaj Supabase kur
e ndizni vetë sinkronizimin e fotove. Asgjë nuk dërgohet në ndonjë server
dhe nuk kërkohet llogari. Pastrimi i të dhënave të faqes i fshin ato - përdorni
**Eksporto / Importo** për të mbajtur një kopje JSON.

As vetë faqja nuk kërkon gjë nga jashtë: shkronjat (Quicksand - po ato me të cilat vizatohet edhe
pasqyra PDF) shërbehen nga i njëjti domen si aplikacioni, jo nga Google Fonts, prandaj hapja e faqes
nuk i tregon askujt se ju e hapët - dhe ndërfaqja duket njësoj edhe offline, ku më parë do të binte
te shkronjat e sistemit.

Një version i ri i aplikacionit nuk instalohet vetë: shkarkohet në sfond dhe pret, me një dritare që
tregon çka ndryshon (nga `CHANGELOG.md`, që ndërtimi e publikon si `/ndryshimet.json`) dhe një buton
**«Përditëso tani»**. Faqja **«Çka ka të re»** (te *Më Shumë*, ose nga numri i versionit te fundi i
faqes) e tregon historinë edhe pa internet.

I vetmi rast kur diçka del nga shfletuesi është kur e vendosni vetë: te faqja **Sinkronizimi**
lidhni një projekt Supabase **tuajin** dhe që nga ai çast libri i llogarive (fotot vetëm kur ndizni
edhe çelësin e tyre) shkon te
*baza juaj*, në rajonin që zgjidhni ju, përmes HTTPS. Projekti, çelësi publik dhe sesioni ruhen në
`localStorage` të kësaj pajisjeje - jo më të ndjeshme se vetë libri i llogarive, që tashmë ndodhet
i plotë në të njëjtin shfletues. Ajo që mban të dhënat të mbyllura është rregulli RLS i skriptit:
çelësi *publishable* (si edhe *anon*-i i vjetër) është publik nga natyra dhe pa hyrjen me email e
fjalëkalim nuk lexon dot asnjë rresht. Çelësat *secret* dhe *service_role* nuk pranohen fare. «Pastro të gjitha të dhënat» e harron edhe këtë
lidhje, që një pajisje e pastruar të mos i shkarkojë të gjitha sërish në sinkronizimin e radhës;
kopja te projekti juaj mbetet derisa ta fshini vetë nga po ajo faqe.

Kuponi fiskal është rasti i dytë, dhe po ashtu vetëm me kërkesën tuaj: kur shtypni «Regjistro
kuponin», ID-ja juaj te ATK dhe teksti i kodit QR shkojnë te funksioni `kuponi` në projektin tuaj, e
prej aty te `fiskalizimi.atk-ks.org` - pikërisht ajo që bën edhe aplikacioni i ATK-së. Asgjë tjetër
nga libri i llogarive nuk niset.

Kufiri i vetëm është kuota që shfletuesi i jep kësaj faqeje, dhe fotot janë e vetmja gjë që i
afrohet asaj; prandaj ato zvogëlohen para se të ruhen, ndahen nga pjesa tjetër e bazës (vetëm
miniatura mbahet në memorie, fotoja e plotë lexohet kur hapet), dhe faqja **Eksporto / Importo**
tregon sa hapësirë ka mbetur e paralajmëron kur kalohet 80%.

Për ta matur: një vit me 3-4 fatura në ditë (≈1.278 foto) zë rreth **167 MB** me cilësinë
*Normale* dhe **134 MB** me *Kursim hapësire* - mbingarkesa e vetë IndexedDB është 0,6%, pra
bajtët e fotove janë praktikisht gjithë kostoja. Në atë shkallë aplikacioni ngarkohet po njësoj
(rreth 1,1 s deri sa faqja bëhet e përdorshme, sepse në memorie hyjnë vetëm miniaturat).

### Kyçja me gjurmë / Face ID

Te **Cilësimet → Siguria** aplikacioni mund të kyçet me gjurmë gishti, Face ID ose Windows Hello -
dhe kyçja nuk është një perde sipër të dhënave, por **shifrim**. Kur aktivizohet, krijohet një çelës
i rastësishëm 256-bit për të dhënat; me të shifrohet (AES-GCM) çdo rekord në IndexedDB - profili,
llogaritë, kategoritë, transaksionet, buxhetet, qëllimet, borxhet, planet, grupet, udhëtimet dhe
fotot e faturave. Vetë çelësi ruhet vetëm i mbështjellë dy herë:

- nga një **passkey** i pajisjes, përmes shtesës WebAuthn **PRF**: passkey-i jep 32 bajtë që
  vetëm ai i prodhon, dhe vetëm pasi pajisja e ka verifikuar gjurmën/fytyrën;
- nga **kodi i rikthimit** (24 shenja, PBKDF2-SHA256 me 600.000 përsëritje), i shfaqur një herë.

Pa njërin nga këto dy, në shfletues mbetet vetëm tekst i shifruar - edhe për dikë që hap mjetet e
zhvilluesit ose kopjon skedarët e profilit. Nuk ka server në asnjë hap: verifikimi i gjurmës bëhet
nga pajisja, shifrimi nga shfletuesi. Jashtë shifrimit mbeten vetëm id-të që i duhen vetë
IndexedDB-së, varret e sinkronizimit (një emër stori, një id, një kohë) dhe cilësimet e kyçjes.
Me Supabase të lidhur, edhe tokenët e sesionit në `localStorage` shifrohen me të njëjtin çelës;
kopja te projekti juaj dhe eksportet (ZIP/JSON/Excel) nuk shifrohen.

Kërkon një shfletues me PRF: Chrome/Edge të rinj (Android, Windows, macOS) dhe Safari në iOS/macOS
18 e lart. Logjika është në `src/lib/shifrimi.js` (i testuar) dhe `src/lib/kycja.js`.

Meqë nuk ka server, «shfletuesi i fshiu» do të thoshte humbje e plotë. Prandaj aplikacioni kërkon
**ruajtje të qëndrueshme** (`navigator.storage.persist()`) sapo të keni të dhëna për të humbur -
jo në hapjen e parë, që të mos dalë një kërkesë leje mbi një aplikacion ende bosh. Chrome-i dhe
Edge-i vendosin vetë, Firefox-i pyet, kurse Safari e shpërfill: atje mbrojtja e vërtetë është ta
shtoni aplikacionin te **ekrani bazë**, sepse WebKit-i i fshin të dhënat e një faqeje të
pavizituar për shtatë ditë shfletimi - bashkë me transaksionet, jo vetëm me fotot - ndërsa një
aplikacion i shtuar te ekrani bazë ka numëruesin e vet dhe nuk preket.

## Sinkronizimi mes pajisjeve

Opsional dhe i fikur derisa ta ndizni vetë. Nuk ka llogari te FinanCarePersonal dhe nuk shtohet
ndonjë server: ju sillni një projekt **Supabase tuajin** dhe të dhënat udhëtojnë mes pajisjeve tuaja
përmes bazës suaj.

### Si vihet në punë

1. Krijoni një projekt te [supabase.com](https://supabase.com/dashboard) - plani falas mjafton, se
   një vit transaksionesh zë disa megabajt.
2. Te **Project Settings** merrni **Project URL** (te *Data API*) dhe çelësin **publishable**
   (`sb_publishable_…`, te *API Keys*). Projektet e vjetra kanë në vend të tij çelësin *anon* te
   skeda *Legacy*; aplikacioni i pranon të dyja, por i riu është ai që Supabase rekomandon dhe ai
   që mund të zëvendësohet i vetëm, pa i prishur çelësat e tjerë. Çelësat *secret* /
   *service_role* mos i kopjoni - aplikacioni i refuzon vetë nëse ngjiten gabimisht.
3. Te faqja **Sinkronizimi**, butoni **Konfiguro projektin** e krijon tabelën: shtypni *Hap SQL
   Editor* - hapet redaktori i projektit **tuaj** me skriptin tashmë brenda - dhe shtypni **Run**.
   Skripti krijon një tabelë të vetme, rregullin RLS, orën e serverit dhe një indeks; përsëritja
   nuk prish gjë, sepse çdo hap i tij kontrollon vetë nëse ekziston. Pastaj kthehuni te aplikacioni
   dhe shtypni **Kontrollo projektin**: përgjigjen e jep vetë baza juaj, jo ekrani.

   Pse nuk e bën vetë aplikacioni, me çelësin që tashmë ngjitët? Sepse çelësi i projektit flet
   vetëm me **PostgREST**, dhe PostgREST-i shërben rreshta - tabela nuk krijohet dot me të. Kjo
   është mbrojtje, jo mangësi: po të mundej, një kopje e vjedhur e `localStorage`-it të shfletuesit
   do të mund ta rishkruante bazën.

   Supabase e ka edhe një API tjetër që *do* ta ekzekutonte skriptin (Management API), dhe
   aplikacioni dikur e ofronte këtë rrugë në këmbim të një *personal access token* të llogarisë.
   Ajo rrugë hiqet: `api.supabase.com` nuk i pranon thirrjet ndër-origjinë nga një faqe, pra
   butoni dështonte te çdo përdorues e çdo pajisje - dhe dështonte pasi kishte kërkuar një
   kredencial që mbulon gjithë llogarinë Supabase, jo vetëm projektin që sinkronizohet. Për ta
   mbajtur, do të duhej një server i vetë aplikacionit që t&apos;ia përcillte token-in Supabase-it;
   pikërisht ajo që ky aplikacion premton se nuk e ka.
4. Në të njëjtën faqe krijoni llogarinë me email e fjalëkalim. Llogaria krijohet **brenda projektit
   tuaj**; në pajisjet e tjera përdorni po ato kredenciale me butonin *Hyr*.

Çelësi mund të ndërrohet më vonë pa u shkëputur - te kartela e lidhjes, *Ndrysho çelësin publik*.
I riu provohet te projekti para se të ruhet, pra një çelës i kopjuar gabimisht nuk e lë pajisjen pa
sinkronizim; ndërrimi i vetë projektit, përkundrazi, kërkon shkëputje, sepse sesioni dhe rreshtat i
takojnë bazës së vjetër.

Te **Authentication → URL Configuration** vendosni edhe **Site URL** te adresa e aplikacionit
tuaj: parazgjedhja e Supabase është `http://localhost:3000`, pra linku i konfirmimit hap një faqe
që nuk ekziston. Me adresën e duhur, ai link ju kthen te aplikacioni **tashmë të futur** - sesioni
vjen brenda vetë linkut, merret në hapje dhe fshihet menjëherë nga adresa.

Adresën e kësaj faqeje shtojeni edhe te **Redirect URLs** te e njëjta faqe. Regjistrimi e kërkon
atë adresë me emër (`redirect_to`), prandaj linku i konfirmimit bie këtu edhe kur Site URL i takon
një aplikacioni tjetër - shih më poshtë.

Supabase-i e ka konfirmimin me email të ndezur si parazgjedhje, pra pajisja e parë duhet ta hapë
linkun që i vjen para se të hyjë. Nëse doni ta kaloni atë hap, fikeni te **Authentication →
Providers → Email**; nëse e lini ndezur, mbani mend se çdo pajisje e re pret konfirmimin e llogarisë,
jo të vetes.

### Një projekt i vetëm për disa aplikacione

Nuk ju duhet një projekt për çdo aplikacion. FinanCare i shkruan rreshtat e vet **vetëm** te
`financare_records`, dhe politika, trigger-i e indeksi e mbajnë emrin e asaj tabele - pra nuk
përplasen dot me tabelën e një aplikacioni tjetër te e njëjta bazë. Skripti i konfigurimit krijon
atë tabelë e nuk prek asgjë tjetër që gjendet aty, dhe ekzekutimi i dytë nuk ndryshon gjë.

Praktikisht kjo do të thotë se një projekt i vetëm mban njëkohësisht FinanCare-n
(`financare_records`), [GuestSeat](https://github.com/rilindkycyku/guestseat)
(`guestseat_records`) dhe [Tavolinën](https://github.com/rilindkycyku/cardgametracker)
(`tavolina_records`). Rreshtat ndahen nga kolona `user_id` dhe nga i njëjti rregull RLS, prandaj
një llogari e vetme - i njëjti email e fjalëkalim - hyn te të tria. Te aplikacioni i parë shtypni
«Krijo llogari», te dy të tjerët «Hyr».

Dy gjëra duhen ditur:

- **Site URL është e përbashkët**, dhe i takon atij aplikacioni që e zuri i pari. Mos ia prekni:
  secili nga këta të tre e kërkon adresën e vet me emër te regjistrimi, prandaj mjafton ta shtoni
  atë adresë te **Redirect URLs**.
- **Skripti i secilit duhet ekzekutuar një herë**, nga vetë aplikacioni përkatës - «Konfiguro
  projektin» te faqja e tij. Secili krijon vetëm tabelën e vet.

**Cili rresht i kujt është** e thotë vetë emri i tabelës, prandaj asnjë aplikacion nuk mban një
kolonë që e përsërit — do të ishte vlerë e derivuar e ruajtur. Kur ajo kolonë duhet vërtet, për ta
lexuar bazën si një e tërë, `sql/tri-aplikacionet.sql` e nxjerr kur lexohet: dy pamje
(`regjistrat_e_aplikacioneve` me kolonën `app`, dhe `aktiviteti_i_aplikacioneve` që thotë cili
aplikacion e preku projektin së fundi). Ekzekutohet një herë te SQL Editor-i, nuk prek asnjë rresht,
i lë jashtë tabelat që s'i keni ngritur ende, dhe hiqet me dy rreshta. Të dyja pamjet rrinë me
`security_invoker`, pra u nënshtrohen të njëjtave rregulla RLS si tabelat poshtë tyre — pa të, një
llogari do t'i shihte rreshtat e një tjetre.

Anash kësaj ka edhe një përfitim që nuk ka të bëjë me kodin: plani falas i Supabase-it e ndal një
projekt që rri disa ditë pa u prekur. Një projekt që e përdorin disa aplikacione - dhe një libër
llogarish preket pothuajse çdo ditë - nuk rri pa u prekur, prandaj edhe të dhënat e atyre
aplikacioneve që hapen më rrallë rrinë gjallë bashkë me të.

### Çfarë ruhet te projekti juaj

Një rresht për çdo rekord - jo e gjithë baza në një rresht të vetëm, dhe jo një tabelë për çdo
store:

| user_id | store | record_id | updated_at | deleted | device_name | data |
| --- | --- | --- | --- | --- | --- | --- |
| `a1b2…` | `transactions` | `tx_m4f2k9x` | `2026-08-11 18:02:18+00` | `false` | `Chrome në Android` | `{"id":"tx_m4f2k9x","data":"2026-08-11","lloji":"shpenzim","vlera":12.34,…}` |

Një libër me 800 transaksione, 6 llogari e 222 kategori (me nënkategoritë) bëhet rreth 1.030 rreshta,
plus një rresht për profilin. Fushat e vetë rekordit rrinë brenda kolonës `data` (jsonb) sepse tabela ndodhet te
projekti **juaj**: po të kishte kolona të shtypura, çdo version i ri që shton një fushë do të
kërkonte një `ALTER TABLE` te secili projekt përpara se aplikacioni të vazhdonte të punonte, dhe
një pajisje ende me versionin e vjetër do të prishej. Kostoja është se rreshti nuk lexohet bukur te
tabela e Supabase-it dhe Postgres-i nuk mund t&apos;i verifikojë tipat fushë për fushë; kërkimi
prapëseprapë bëhet normalisht:

```sql
select data->>'pershkrimi'        as pershkrimi,
       (data->>'vlera')::numeric  as vlera,
       data->>'data'              as dita
from financare_records
where store = 'transactions' and not deleted
order by dita desc;
```

### Kontrolli i kopjes në cloud

`sql/kontrollo-dhe-pastro.sql` ekzekutohet te SQL Editor i projektit tuaj dhe përgjigjet katër
pyetjeve që tabela nuk i thotë vetë: sa mban secili store, **cili sinkronizim i shkroi cilat
rreshta dhe kur** (ngarkimet vijnë në tufa, pra historiku lexohet si listë ngjarjesh), a ka
kategori a transaksione të dyfishta, dhe a ka rekorde që tregojnë nga diçka e fshirë. Pjesët e
para vetëm lexojnë.

Një gjë vlen të mbahet mend para se të fshini ndonjë rresht atje: **`delete` nuk funksionon si
fshirje.** Sinkronizimi e njeh fshirjen vetëm si rresht me `deleted = true` - një varr, që udhëton
te pajisjet. Një rresht i zhdukur pa gjurmë e ka pajisjen ende duke e mbajtur rekordin, dhe
kontrolli i përditshëm do ta ngarkojë sërish. Skripti e bën si duhet.

### Kur skema ndryshon

Bazën e administroni ju, pra nuk ka deploy që ta prekë dhe nuk ka mënyrë t&apos;ju gjejë dikush po
t&apos;i duhet një ndryshim atje. Prandaj **aplikacioni është ai që di**: mban vetë listën e
migrimeve (`src/lib/skema.js`), lexon te cili prej tyre ka arritur projekti juaj dhe i ekzekuton
ato që mungojnë.

- Versioni i projektit ruhet si një rresht i zakonshëm i tabelës që tashmë keni
  (`store = 'meta'`) - jo si tabelë e vetën, e cila do të ishte një migrim për të krijuar gjënë që
  mban shënim migrimet.
- Faqja **Sinkronizimi** e krahason atë me versionin që sjell ky release. Kur projekti ka mbetur
  pas, del një njoftim që thotë **cilat hapa** i mungojnë, me fjalë e jo me numra, dhe butoni
  *Përditëso projektin* ekzekuton **vetëm ato** - jo gjithë skriptin nga e para.
- Një projekt i konfiguruar para se të fillonte ky numërim lexohet si versioni 1, pra askush nuk
  njoftohet kot.
- Migrimet janë **vetëm-shtesë** dhe të përsëritshme pa dëm: një pajisje ende me versionin e vjetër
  duhet të vazhdojë të sinkronizohet kundër një projekti që një pajisje e re sapo e përditësoi.
  Prandaj një kolonë nuk hiqet në të njëjtin release që ndalon së shkruari në të.

**Nënkategoritë nuk kërkojnë asnjë ndryshim te projekti juaj.** Prindi i një kategorie ruhet si një
fushë e zakonshme brenda `data` (`{"id":"cat_…","emri":"Market","prindi":"cat_default_ushqim"}`),
pra skripti SQL mbetet ai që ishte, nuk ka `ALTER TABLE` për të bërë, dhe një pajisje ende me
versionin e vjetër vazhdon të sinkronizohet - thjesht e ruan fushën pa e kuptuar, derisa të
përditësohet. Kjo ishte arsyeja pse kolona është `jsonb` që në fillim.

### Si bashkohen ndryshimet

- Çdo rekord i ndryshuar këtu mbetet i shënuar **«ende i padërguar»** (`sinkPezull`) derisa cloud-i
  ta pranojë - një flamur, jo një krahasim datash, sepse një telefon me orë të gabuar e di
  përsosmërisht *që* ndryshoi diçka; gabon vetëm te *kur*. Flamuri vihet në një pikë të vetme te
  `db.js`, pra asnjë formular nuk e ka për detyrë ta mbajë mend.
- Çdo fshirje lë një **shënim varri** në një store të vetin (`fshirjet`, DB_VERSION 5). Pa të, një
  transaksion i fshirë në telefon do të dukej thjesht «i pamarrë ende» nga kompjuteri dhe do të
  rishkarkohej - fshirja do të ishte e pamundur.
- Një sinkronizim merr vetëm çka ka ndryshuar që nga hera e fundit, aplikon atë që erdhi, pastaj
  dërgon çka pret ende. Rregulli mes pajisjeve është **fiton e fundit që sinkronizohet**, për
  rresht: dy pajisje që shtojnë rreshta të ndryshëm nuk përplasen kurrë, kurse i njëjti transaksion
  i redaktuar në të dyja pa qenë online në mes mbetet me versionin që u ngarkua i fundit. Asgjë e
  shkruar në një pajisje nuk hidhet poshtë para se të jetë dërguar të paktën një herë.
- **Orën e vendos serveri, jo pajisja.** Skripti krijon një trigger që i vulos rreshtat me `now()`
  të Postgres-it, dhe çdo ngarkim e lexon atë orë mbrapsht e ruan si të vetën - kështu dy pajisje
  krahasohen gjithnjë me një orë të vetme. Nëse projekti juaj është konfiguruar para se ky hap të
  ekzistonte, aplikacioni e vë re vetë (koha e kthyer është saktësisht ajo që dërgoi) dhe ju kërkon
  ta ekzekutoni skriptin sërish.
- Rekordet e krijuara para se të ekzistonte sinkronizimi datohen te epoka, jo te «tani»: kështu një
  pajisje e re, që sapo ka mbjellë kategoritë e parazgjedhura me të njëjtat id, nuk i mbishkruan
  riemërtimet e pajisjes së vjetër. **Të njëjtën datë marrin edhe listat e parazgjedhura** kudo që
  krijohen - te hapja e parë e bazës, te «Kthe listat e parazgjedhura» dhe pas një pastrimi të plotë
  (`putSeed` te `db.js`). Pa këtë, një tablet i pastruar dhe i rilidhur i çonte 127 rreshta të
  sapokrijuar mbi një vit kategorish të vërteta, sepse për rregullat e zakonshme ato ishin
  «ndryshime të padërguara» dhe ndryshimi i padërguar fiton.
- **Një pajisje e sapolidhur nuk dërgon asgjë derisa ta pyesë përdoruesin.** Sapo lidhet, ajo vetëm
  lexon; faqja i tregon të dyja anët të numëruara (sa rreshta ka projekti, sa rekorde ka pajisja, sa
  përputhen) dhe kërkon një nga tri përgjigjet: **Bashko** (projekti fiton çdo përplasje, ngarkohet
  vetëm ajo që projekti nuk e ka), **Merr nga projekti** (pajisja bëhet kopje e tij) ose **Dërgo**
  (kjo pajisje mbishkruan projektin). Të dyja të fundit kërkojnë të shkruhet fjala përkatëse, si
  fshirja te Cilësimet. Pajisjet e lidhura para këtij release nuk pyeten - ato kanë vite që
  sinkronizohen.
- **Çdo rresht mban emrin e pajisjes që e dërgoi** (`device_id` / `device_name`, migrimi 2). Me një
  llogari të vetme në të gjitha pajisjet, kjo është e vetmja mënyrë t&apos;i përgjigjesh pyetjes
  «cila pajisje e bëri këtë?». Emri jepet vetë nga shfletuesi ("Chrome në Android") dhe ndryshohet
  te faqja **Sinkronizimi**, ku qëndron edhe lista e pajisjeve që kanë sinkronizuar ndonjëherë me
  projektin - me kohën e fundit, sa rekorde mban secila dhe sa dërgoi herën e fundit - dhe gjurma e
  rreshtave të fundit të shkruar. Emri ruhet vetëm te ai shfletues: ai përshkruan pajisjen, jo
  paratë, pra nuk sinkronizohet.
- Sinkronizimi bëhet vetë - kur hapet aplikacioni, pak sekonda pas çdo ndryshimi, kur ktheheni te
  skeda, kur pajisja kthehet online dhe çdo dhjetë minuta sa kohë faqja rri e hapur - ose vetëm me
  buton, sipas çelësit te faqja.
- **Gjendja duket te shiriti i sipërm**, në çdo faqe: një re e qetë kur gjithçka ka shkuar, një
  shenjë e verdhë kur ka ndryshime që presin, dhe një e kuqe kur përpjekja e fundit dështoi ose kur
  sesioni ka mbaruar. Kjo e fundit është arsyeja që ekziston: një pajisje që ka pushuar së
  sinkronizuari duket krejt normale, dhe askush nuk hap një faqe për diçka që e beson në rregull.
  <br />Dy gjëra nuk rregullohen duke pritur: **sesioni i mbaruar** (fjalëkalimi u ndryshua,
  projekti u ndal) dhe **projekti i pakonfiguruar** (tabela nuk është krijuar ende, pra çdo
  sinkronizim dështon sapo niset). Prandaj vetëm këto dy raste e ndalojnë një herë përdoruesin te
  **Paneli**, me një dritare që e thotë hapur dhe e çon me një buton te vendi ku zgjidhet - te
  fjalëkalimi, ose direkt te dritarja e konfigurimit, e cila hapet vetë me të mbërritur; shtyrja mbahet mend sa
  kohë aplikacioni rri i hapur, dhe kthehet herën tjetër sepse mbetet e vërtetë.
- **Fotot e faturave sinkronizohen vetëm me çelësin «Sinkronizo edhe fotot e faturave»**, që ruhet te
  profili dhe vlen për çdo pajisje. Të dhënat e fotos (cilit transaksion i përket, emri, madhësia)
  udhëtojnë si rreshta të zakonshëm të tabelës, me të njëjtat rregulla dhe shënime varri; vetë fotoja
  shkon te bucket-i privat `financare-faturat` i Storage (migrimi 3 i skemës), te
  `<user_id>/<id e faturës>`, ku rregullat lejojnë secilin vetëm te dosja e vet. Krahasimi bëhet
  çdo herë nga e para - të dhënat, fotot e pajisjes dhe lista e bucket-it me madhësinë e secilës -
  pa listë të vetme «të ngarkuarash» që mund të dalë nga hapi; madhësia e dallon foton e ringjeshur.
  Fotoja ngarkohet ashtu siç është, pa shifrimin e kyçjes me gisht (atë çelës e ka vetëm një pajisje),
  njësoj si rreshtat e tabelës. Pa çelësin, për t&apos;i çuar diku tjetër mbetet arkivi ZIP.
- **Vendndodhjet e transaksioneve** sinkronizohen si çdo fushë tjetër, përveç nëse te faqja **Vendet**
  ndizet «Mos i dërgo vendndodhjet në cloud»: atëherë transaksioni shkon pa pikën dhe secila pajisje
  mban pikat e veta, edhe kur transaksionin e ndryshon një pajisje tjetër.

Rregullat e mësipërme janë funksione të pastra në `src/lib/sinkronizimi.js` dhe mbulohen me teste në
`src/lib/sinkronizimi.test.js` - çfarë dërgohet, çfarë aplikohet, cila kopje fiton dhe si udhëton një
fshirje, pa bazë të dhënash e pa rrjet.

## Struktura

```
src/
  Context/    DataContext (ngarkon dhe ruan gjithçka), SyncContext (sinkronizimi automatik),
              ThemeContext, DialogContext
  lib/        db.js (IndexedDB), finance.js (çdo kalkulim), csv.js (leximi i ekstraktit),
              kategorite.js (nënkategoritë: prindi, familja, pema e kërkimi i zgjedhësit),
              skema.js (migrimet e projektit tuaj Supabase, të numëruara),
              pajisja.js (emri dhe id-ja e kësaj pajisjeje, vula e çdo rreshti të dërguar),
              opsionet.js (rekordet e aplikacionit si rreshta për zgjedhësin),
              rregullat.js (kujtesa e kategorive), images.js (përpunimi i fotove të faturave),
              zip.js (arkivi i kopjes së plotë), calc.js (llogaritësi i fushave të vlerës),
              supabase.js (klienti i vogël i projektit tuaj), sinkronizimi.js (rregullat e bashkimit),
              format.js, options.js, exportExcel.js,
              udhezimet.js (teksti i Udhëzuesit: një udhëzim për çdo faqe, i kërkueshëm),
              grupet.js (ndarja e faturave dhe kalimi te borxhet), vendndodhjet.js (vendet),
              shifrimi.js (shifrimi i të dhënave), kycja.js (kyçja me gjurmë / Face ID)
  Components/ NavBar, Footer, Tabela (kërkim/renditje/eksport), modalet e shtimit, Ui.jsx,
              ZgjedhesiKategorive (zgjedhësi me dritare i çdo fushe kategorie),
              Faturat/ (fusha e fotove, galeria e një transaksioni, shikuesi)
  Pages/      Paneli, Transaksionet, Llogaritë, Borxhet & Kartelat, Grupet, Vendet, Kategoritë, Buxhetet,
              Qëllimet, Shpenzimet e Planifikuara, Pagesat e Përsëritura, Statistikat,
              Cilësimet, Të dhënat (Sinkronizimi + Eksporto/Importo, një faqe me dy gjysma
              te /sinkronizimi dhe /te-dhena), Importo nga CSV, Udhëzuesi
```

Kalkulimet financiare janë të gjitha funksione të pastra në `src/lib/finance.js` - bilancet,
rrjedha e parasë, ndarjet sipas kategorive, ecuria e buxheteve/qëllimeve, skedulimi i pagesave
të përsëritura, shpenzimet e planifikuara, shpenzimi ditor, parashikimi i bilancit dhe kostoja
vjetore - pra faqet mbeten të hollra dhe të gjitha numrat vijnë nga një burim i vetëm.
Borxhet janë ndarje e qëllimshme: ruhen në një `objectStore` të vetin dhe asnjë funksion i
bilancit nuk i lexon, prandaj një shënim borxhi nuk mund ta prekë bilancin edhe nëse do të donte.
Fotot e faturave ndahen për një arsye tjetër: `faturat` mban vetëm të dhënat e vogla me miniaturën,
kurse `faturaSkedaret` fotot e plota, të cilat lexohen vetëm kur hapet njëra - kështu aplikacioni
vazhdon ta ngarkojë të gjithë bazën në memorie ashtu siç e bënte më parë. Të dyja janë `Blob`, jo
tekst: base64 do t&apos;i shtonte një të tretën çdo fotoje në disk dhe do të mbante një varg për
çdo miniaturë në memorie. E vetmja pikë ku base64 është i pashmangshëm mbetet eksporti JSON.
