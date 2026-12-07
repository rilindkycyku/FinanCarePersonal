import { useMemo, useState } from "react";
import { Container, Row, Col, Button, Modal, Form } from "react-bootstrap";
import { Car, Fuel, Gauge, Route, Plus, Wrench, BarChart3, Droplets, Tags, Settings2, Trash2 } from "lucide-react";
import NavBar from "../Components/NavBar";
import Footer from "../Components/Footer";
import PageTitle from "../Components/PageTitle";
import ButoniUdhezimit from "../Components/ButoniUdhezimit";
import PageLoading from "../Components/PageLoading";
import ShtoTransaksionin from "../Components/ShtoTransaksionin";
import Tabela from "../Components/Tabela/Tabela";
import Zgjedhesi from "../Components/Zgjedhesi";
import { Kpi, Panel, ProgressBar, Empty } from "../Components/Ui";
import { useData } from "../Context/DataContext";
import { useDialog } from "../Context/DialogContext";
import { makeId } from "../lib/db";
import { emriIPlote, eshteArkivuar, pemaKategorive } from "../lib/kategorite";
import { getIcon } from "../lib/icons";
import { formatDate, formatNumber, plainAmount, todayISO } from "../lib/format";
import { MONTHS_SHORT } from "../lib/options";
import {
  gjendjaEServisit, intervaletEServisit, karburantiId, kilometrazhi, listaEMakinave, LLOJET_E_SERVISIT, mbushjet,
  metodaKonsumit, permbledhjaKarburantit, profiliIMakines, transaksionetEMakines, servisiId, shpenzimetEMakines, shpenzimetMujore, shpenzimetTjera, zgjedhjaEKategorive,
} from "../lib/makina";
import "./Styles/PremiumTheme.css";
import "./Styles/DizajniPergjithshem.css";
import "./Styles/Personal.css";

const numer = (v, shifra = 1) => (v === null || v === undefined ? "-" : formatNumber(v, shifra));

/** The periods the page can be read over. "Gjithçka" is the default: a car's figures only mean
 * something over many fills, and a new month would otherwise open on an empty page. */
const PERIUDHAT = [
  { value: "gjitha", label: "Gjithçka" },
  { value: "12", label: "12 muajt e fundit" },
  { value: "3", label: "3 muajt e fundit" },
  { value: "viti", label: "Ky vit" },
];

function kufijte(periudha, sot) {
  if (periudha === "viti") return { nga: `${sot.slice(0, 4)}-01-01`, deri: sot };
  const muaj = Number(periudha);
  if (!muaj) return { nga: "", deri: "" };
  const [v, m, d] = sot.split("-").map(Number);
  const nga = new Date(Date.UTC(v, m - 1 - muaj, d));
  return { nga: nga.toISOString().slice(0, 10), deri: sot };
}

/**
 * The car - what the fuel burns and costs, and everything else the car took.
 *
 * Nothing here is stored separately (lib/makina.js says why): a refuel is a fuel expense with its
 * litres and trip kilometres on it, and the other lines are the car's categories. So this page only
 * reads, and «Mbushje e re» opens the ordinary transaction form with the fuel category chosen.
 */
function Makina() {
  const {
    transactions: teGjithaTransaksionet, categories, profile: profiliPlote, loading, money, simboli, llogariaKryesore,
    saveProfile,
  } = useData();
  // Several cars (lib/makina.js): the page reads one at a time. From here on `transactions` holds
  // only this car's expenses (plus everything that is not a car's) and `profile` carries this car's
  // settings, so every figure below is the chosen car's without knowing there are others.
  const makinat = listaEMakinave(profiliPlote);
  const [makinaZgjedhur, setMakinaZgjedhur] = useState(null);
  const makina = makinat.find((m) => m.id === makinaZgjedhur) || makinat[0];
  const profile = useMemo(() => profiliIMakines(profiliPlote, makina), [profiliPlote, makina]);
  const transactions = useMemo(
    () => transaksionetEMakines(teGjithaTransaksionet, categories, profiliPlote, makina.id),
    [teGjithaTransaksionet, categories, profiliPlote, makina.id]
  );
  const [menaxhoMakinat, setMenaxhoMakinat] = useState(false);
  const [zgjedhKategorite, setZgjedhKategorite] = useState(false);
  const [cilesimet, setCilesimet] = useState(false);
  const [periudha, setPeriudha] = useState("gjitha");
  const [forma, setForma] = useState(null);
  const sot = todayISO();
  const { nga, deri } = kufijte(periudha, sot);

  const teGjithaMbushjet = useMemo(() => mbushjet(transactions, categories, profile), [transactions, categories, profile]);
  const lista = useMemo(
    () => teGjithaMbushjet.filter((m) => (!nga || m.tx.data >= nga) && (!deri || m.tx.data <= deri)),
    [teGjithaMbushjet, nga, deri]
  );
  const p = useMemo(() => permbledhjaKarburantit(lista), [lista]);
  const shpenzimet = useMemo(
    () => shpenzimetEMakines(transactions, categories, profile, { nga, deri }),
    [transactions, categories, profile, nga, deri]
  );
  const mujore = useMemo(() => shpenzimetMujore(transactions, categories, profile, sot, 12), [transactions, categories, profile, sot]);
  const maxMuaji = Math.max(...mujore.map((m) => m.vlera), 0);
  const maxKategori = Math.max(...shpenzimet.rreshtat.map((r) => r.vlera), 0);
  const kategoriaKarburantit = categories.find((c) => c.id === karburantiId(profile));
  const kategoriaServisit = categories.find((c) => c.id === servisiId(profile));
  const servisi = useMemo(() => gjendjaEServisit(transactions, categories, profile), [transactions, categories, profile]);
  const kmTani = useMemo(() => kilometrazhi(transactions, categories, profile), [transactions, categories, profile]);

  // What the car costs per kilometre all in: everything the car took over the kilometres the fills
  // recorded in the same period. Only shown when the period has kilometres at all.
  const kostoTotalePerKm = p.km > 0 ? shpenzimet.gjithsej / p.km : null;

  const rows = lista.map((m) => ({
    ID: m.tx.id,
    Data: formatDate(m.tx.data),
    Përshkrimi: m.tx.pershkrimi || emriIPlote(categories, m.tx.kategoriaId),
    Litra: m.litra ? numer(m.litra, 2) : "",
    // The road this fill's fuel covered - under "paraprake" typed on the next fill (lib/makina.js).
    Km: m.km ? `${numer(m.km, 1)} km` : "",
    [`${simboli}/L`]: m.cmimi ? numer(m.cmimi, 3) : "",
    Konsumi: m.konsumi ? `${numer(m.konsumi, 2)} L/100 km` : "",
    [`Vlera (${simboli})`]: plainAmount(m.tx.vlera),
  }));

  const zgjedhura = zgjedhjaEKategorive(categories, profile);
  const tjerat = useMemo(
    () =>
      shpenzimetTjera(transactions, categories, profile).filter(
        (t) => (!nga || t.data >= nga) && (!deri || t.data <= deri)
      ),
    [transactions, categories, profile, nga, deri]
  );
  const rreshtatTjere = tjerat.map((t) => ({
    ID: t.id,
    Data: formatDate(t.data),
    Kategoria: emriIPlote(categories, t.kategoriaId),
    Përshkrimi: t.pershkrimi || "-",
    [`Vlera (${simboli})`]: plainAmount(t.vlera),
  }));
  // «Shpenzim Tjetër» opens on the car's first non-fuel category - usually «Servis & Gomat» - and
  // the picker in the form offers the rest.
  const shpenzimTjeter = () =>
    setForma({ lloji: "shpenzim", kategoriaId: zgjedhura[0] || "", llogariaId: llogariaKryesore?.id || "", makinaId: makina.id });

  if (loading) return <PageLoading title="Makina" />;

  return (
    <div className="fcp-page">
      <PageTitle title="Makina" />
      <NavBar />

      <main className="fcp-main">
        <Container className="pt-4">
          <div className="fcp-page-head">
            <div>
              <h1>Makina</h1>
              <p>Sa djeg dhe sa kushton makina - për çdo mbushje, për 100 km, dhe gjithçka tjetër që merr: servis, parkim, sigurim.</p>
              <ButoniUdhezimit className="mt-2" />
            </div>
            <Button
              className="btn-primary"
              disabled={!kategoriaKarburantit}
              onClick={() =>
                setForma({ lloji: "shpenzim", kategoriaId: karburantiId(profile), llogariaId: llogariaKryesore?.id || "", makinaId: makina.id })
              }
            >
              <Plus size={16} className="me-1" /> Mbushje e Re
            </Button>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <Button variant="outline-light" size="sm" onClick={shpenzimTjeter}>
              <Wrench size={14} className="me-1" /> Shpenzim Tjetër (servis, parkim, sigurim…)
            </Button>
            <Button
              variant="outline-light"
              size="sm"
              disabled={!kategoriaServisit}
              onClick={() =>
                setForma({ lloji: "shpenzim", kategoriaId: servisiId(profile), llogariaId: llogariaKryesore?.id || "", makinaId: makina.id })
              }
            >
              <Wrench size={14} className="me-1" /> Servis
            </Button>
            <Button variant="outline-light" size="sm" onClick={() => setZgjedhKategorite(true)}>
              <Tags size={14} className="me-1" /> Kategoritë e makinës ({zgjedhura.length + 1})
            </Button>
            <Button variant="outline-light" size="sm" onClick={() => setCilesimet(true)}>
              <Settings2 size={14} className="me-1" /> Cilësimet (servisi, km)
            </Button>
            <Button variant="outline-light" size="sm" onClick={() => setMenaxhoMakinat(true)}>
              <Car size={14} className="me-1" /> Makinat ({makinat.length})
            </Button>
          </div>

          <div className="fcp-makina-periudha mb-3 d-flex flex-wrap gap-2">
            {makinat.length > 1 && (
              <Zgjedhesi
                opsionet={makinat.map((m) => ({ value: m.id, label: m.emri || "Makina" }))}
                titulli="Makina"
                value={makina.id}
                onChange={setMakinaZgjedhur}
              />
            )}
            <Zgjedhesi opsionet={PERIUDHAT} titulli="Periudha" value={periudha} onChange={setPeriudha} />
          </div>

          {!kategoriaKarburantit && (
            <Empty>
              Kategoria «Karburant» nuk gjendet më. Shtojeni sërish te Kategoritë që mbushjet të numërohen këtu.
            </Empty>
          )}

          <Row className="g-3 mb-3">
            <Kpi
              label="Konsumi mesatar"
              value={p.konsumi === null ? "-" : `${numer(p.konsumi, 2)} L/100 km`}
              sub={p.konsumi === null ? "shkruani litrat dhe km te mbushja" : `${numer(p.litra, 1)} L mbi ${numer(p.km, 0)} km`}
              icon={Gauge}
              color="emerald"
            />
            <Kpi
              label="Karburanti për 100 km"
              value={p.kostoPer100 === null ? "-" : money(p.kostoPer100)}
              sub={p.cmimiMesatar === null ? "" : `mesatarisht ${numer(p.cmimiMesatar, 3)} ${simboli}/L`}
              icon={Route}
              color="cyan"
            />
            <Kpi
              label="Karburanti"
              value={money(p.vlera)}
              sub={`${p.mbushje} mbushje`}
              icon={Fuel}
              color="amber"
            />
            <Kpi
              label="Makina gjithsej"
              value={money(shpenzimet.gjithsej)}
              sub={kostoTotalePerKm === null ? "karburant, servis, parkim, sigurim" : `${money(kostoTotalePerKm * 100)} për 100 km, gjithçka`}
              icon={Car}
              color="violet"
            />
          </Row>

          <div className="mb-3">
          <Panel title="Servisi" icon={Wrench}>
            <div className="fcp-row-sub mb-2">
              {kmTani
                ? `Kilometrazha tani ≈ ${numer(kmTani.km, 0)} km (leximi ${numer(kmTani.leximi.km, 0)} km më ${formatDate(kmTani.leximi.data)}${kmTani.shtuar > 0 ? ` + ${numer(kmTani.shtuar, 0)} km nga mbushjet pas tij` : ""})`
                : "Kilometrazha s'dihet ende - shkruajeni te Cilësimet, te një mbushje ose te servisi."}
            </div>
            {servisi.map((s) => (
              <div className="fcp-row" key={s.id}>
                <div className="fcp-row-icon">
                  <Wrench size={16} />
                </div>
                <div className="fcp-row-main">
                  <div className="fcp-row-title">{s.emri}</div>
                  <div className="fcp-row-sub">
                    {s.iFundit
                      ? `I fundit: ${numer(s.iFundit.km, 0)} km${s.iFundit.data ? ` (${formatDate(s.iFundit.data)})` : ""} · i radhës: ${numer(s.iRadhes, 0)} km · çdo ${numer(s.intervali, 0)} km`
                      : `Asnjë ${s.emri.toLowerCase()} me kilometrazhë - shtojeni me «Servis» ose te Cilësimet · çdo ${numer(s.intervali, 0)} km`}
                  </div>
                </div>
                <div className={`fcp-row-value ${s.mbeten !== null && s.mbeten <= 0 ? "fcp-neg" : s.mbeten !== null && s.mbeten <= 1000 ? "text-warning" : ""}`}>
                  {s.mbeten === null ? "-" : s.mbeten > 0 ? `edhe ${numer(s.mbeten, 0)} km` : `kaloi ${numer(-s.mbeten, 0)} km`}
                </div>
              </div>
            ))}
          </Panel>
          </div>

          <Row className="g-3 mb-3">
            <Col xl={6}>
              <Panel title="Muaj pas Muaji" icon={BarChart3}>
                {maxMuaji === 0 ? (
                  <Empty>Ende asnjë shpenzim i makinës në 12 muajt e fundit.</Empty>
                ) : (
                  <>
                    <div className="fcp-udh-ditet" role="img" aria-label="Shpenzimet e makinës për çdo muaj">
                      {mujore.map((m) => (
                        <div
                          className="fcp-udh-dita"
                          key={m.muaji}
                          title={`${MONTHS_SHORT[Number(m.muaji.slice(5)) - 1]} ${m.muaji.slice(0, 4)} · ${money(m.vlera)} (karburant ${money(m.karburant)})`}
                        >
                          <div className="fcp-udh-shtylla-kuti fcp-makina-kolona">
                            {m.vlera > 0 && (
                              <div className="fcp-makina-shtylla" style={{ height: `${(m.vlera / maxMuaji) * 100}%` }}>
                                <div className="fcp-makina-tjera" style={{ flexGrow: m.vlera - m.karburant }} />
                                <div className="fcp-makina-karburant" style={{ flexGrow: m.karburant }} />
                              </div>
                            )}
                          </div>
                          <div className="fcp-udh-dita-etiketa">{MONTHS_SHORT[Number(m.muaji.slice(5)) - 1]}</div>
                        </div>
                      ))}
                    </div>
                    <div className="fcp-row-sub mt-2 d-flex gap-3">
                      <span><span className="fcp-makina-shenja karburant" /> Karburant</span>
                      <span><span className="fcp-makina-shenja tjera" /> Të tjera</span>
                    </div>
                  </>
                )}
              </Panel>
            </Col>
            <Col xl={6}>
              <Panel title="Ku Shkojnë Paratë" icon={Wrench}>
                {shpenzimet.rreshtat.length === 0 ? (
                  <Empty>Asnjë shpenzim i makinës në këtë periudhë.</Empty>
                ) : (
                  shpenzimet.rreshtat.map((r) => {
                    const k = categories.find((c) => c.id === r.kategoriaId);
                    const Ikona = getIcon(k?.ikona);
                    return (
                      <div className="fcp-row" key={r.kategoriaId}>
                        <div className="fcp-row-icon" style={{ color: k?.ngjyra }}>
                          <Ikona size={16} />
                        </div>
                        <div className="fcp-row-main">
                          <div className="fcp-row-title">{k?.emri || emriIPlote(categories, r.kategoriaId)}</div>
                          <div className="fcp-row-sub">{r.nr} ×</div>
                        </div>
                        <div className="fcp-row-bar">
                          <ProgressBar value={(r.vlera / maxKategori) * 100} color={k?.ngjyra} small />
                        </div>
                        <div className="fcp-row-value fcp-neg">{money(r.vlera)}</div>
                      </div>
                    );
                  })
                )}
              </Panel>
            </Col>
          </Row>

          {rows.length === 0 ? (
            <Empty>
              <Droplets size={18} className="me-1" />
              Ende asnjë mbushje. Te mbushja e radhës shkruani litrat (ose çmimin për litër) dhe kilometrat e
              numëruesit që nga mbushja e fundit - këtu do të shihni sa djeg makina dhe sa kushton çdo 100 km.
            </Empty>
          ) : (
            <Tabela
              data={rows}
              tableName="Mbushjet e karburantit"
              mosShfaqID
              funksionButonEdit={(id) => setForma(transactions.find((t) => t.id === id) || null)}
              kartela={{ titulli: ["Data"], vlera: `Vlera (${simboli})`, nentitulli: ["Konsumi", "Km"] }}
            />
          )}

          <div className="mt-4" />
          {rreshtatTjere.length === 0 ? (
            <Empty>
              Asnjë shpenzim tjetër i makinës në këtë periudhë. Servisin, gomat, regjistrimin, larjen, parkimin
              dhe sigurimin i shtoni me «Shpenzim Tjetër» - ose nga çdo vend tjetër, në kategoritë e makinës.
            </Empty>
          ) : (
            <Tabela
              data={rreshtatTjere}
              tableName="Shpenzimet e tjera të makinës"
              mosShfaqID
              funksionButonEdit={(id) => setForma(transactions.find((t) => t.id === id) || null)}
              kartela={{ titulli: ["Kategoria"], vlera: `Vlera (${simboli})`, nentitulli: ["Data", "Përshkrimi"] }}
            />
          )}

          <ZgjedhjaEKategorive
            show={zgjedhKategorite}
            onHide={() => setZgjedhKategorite(false)}
            categories={categories}
            karburanti={karburantiId(profile)}
            zgjedhura={zgjedhura}
            onRuaj={async (lista) => {
              // The whole profile goes back: putProfile replaces the record, and saving only this field
              // (2.41.0) wiped the name, currency and every other setting.
              await saveProfile({ ...profiliPlote, kategoriteMakines: [karburantiId(profile), ...lista] });
              setZgjedhKategorite(false);
            }}
          />

          <CilesimetEMakines
            show={cilesimet}
            onHide={() => setCilesimet(false)}
            profile={profile}
            sot={sot}
            emri={makinat.length > 1 ? makina.emri : ""}
            onRuaj={async (ndryshimet) => {
              // The settings belong to the car on screen; the list is written whole, the first time too.
              await saveProfile({
                ...profiliPlote,
                makinat: makinat.map((m) => (m.id === makina.id ? { ...m, ...ndryshimet } : m)),
              });
              setCilesimet(false);
            }}
          />

          <MenaxhimiIMakinave
            show={menaxhoMakinat}
            onHide={() => setMenaxhoMakinat(false)}
            makinat={makinat}
            onRuaj={async (lista) => {
              await saveProfile({ ...profiliPlote, makinat: lista });
              setMenaxhoMakinat(false);
            }}
          />

          <ShtoTransaksionin show={Boolean(forma)} onHide={() => setForma(null)} initial={forma} />
        </Container>
      </main>

      <Footer />
    </div>
  );
}

const METODAT = [
  { value: "paraprake", label: "Zero te çdo mbushje - km i takojnë mbushjes së kaluar" },
  { value: "plot", label: "Plot-plot - km i takojnë mbushjes ku shkruhen" },
];

const pozitivOseBosh = (v) => {
  const n = Number(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

/**
 * The car's settings: how the trip meter is read, the service intervals, a service done before the
 * app was used, and an odometer reading. All on the profile (lib/makina.js).
 */
function CilesimetEMakines({ show, onHide, profile, sot, emri, onRuaj }) {
  const fillimi = () => {
    const i = intervaletEServisit(profile);
    const f = profile?.servisi?.iFundit ?? {};
    return {
      metoda: metodaKonsumit(profile),
      vogel: String(i.vogel),
      madh: String(i.madh),
      fundVogel: f.vogel?.km ? String(f.vogel.km) : "",
      fundMadh: f.madh?.km ? String(f.madh.km) : "",
      km: profile?.kilometrazhi?.km ? String(profile.kilometrazhi.km) : "",
    };
  };
  const [f, setF] = useState(fillimi);
  const [ruhet, setRuhet] = useState(false);
  const ndrysho = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const fusha = (k, label, placeholder) => (
    <Form.Group className="mb-2" controlId={`mk-${k}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control type="text" inputMode="numeric" placeholder={placeholder} value={f[k]} onChange={ndrysho(k)} />
    </Form.Group>
  );

  const ruaj = async () => {
    const vjeter = profile?.servisi?.iFundit ?? {};
    const baza = (km, para) => (km === null ? null : km === para?.km ? para : { km, data: sot });
    const kmRi = pozitivOseBosh(f.km);
    setRuhet(true);
    try {
      await onRuaj({
        metodaKonsumit: f.metoda,
        servisi: {
          intervalet: { vogel: pozitivOseBosh(f.vogel) ?? 13000, madh: pozitivOseBosh(f.madh) ?? 80000 },
          iFundit: { vogel: baza(pozitivOseBosh(f.fundVogel), vjeter.vogel), madh: baza(pozitivOseBosh(f.fundMadh), vjeter.madh) },
        },
        // A reading keeps its date until the number changes; a new number is today's.
        kilometrazhi:
          kmRi === null ? null : kmRi === profile?.kilometrazhi?.km ? profile.kilometrazhi : { km: kmRi, data: sot },
      });
    } finally {
      setRuhet(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} onEnter={() => setF(fillimi())} centered scrollable className="sp-modal">
      <Modal.Header closeButton>
        <Modal.Title>Cilësimet e makinës{emri ? ` - ${emri}` : ""}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="mb-3">
          <Zgjedhesi
            opsionet={METODAT}
            titulli="Numëruesi i rrugës (trip)"
            value={f.metoda}
            onChange={(v) => setF((p) => ({ ...p, metoda: v }))}
          />
          <p className="fcp-modal-hint mt-1">
            Nëse e ktheni trip-in në zero sa herë që mbushni (edhe me 20 €), kilometrat që shkruani te mbushja e
            radhës janë rruga e mbushjes së kaluar - zgjidhni të parën. Nëse mbushni gjithmonë plot, zgjidhni të dytën.
          </p>
        </div>
        {fusha("km", "Kilometrazha tani (km në sahat)", "p.sh. 276997")}
        {fusha("vogel", "Servisi i vogël çdo (km)", "13000")}
        {fusha("madh", "Servisi i madh çdo (km)", "80000")}
        <p className="fcp-modal-hint mt-2 mb-1">
          Servisi i fundit para se ta përdornit aplikacionin (opsionale) - servisët e rinj i shtoni me «Servis».
        </p>
        {fusha("fundVogel", `${LLOJET_E_SERVISIT[0].emri} i fundit në (km)`, "p.sh. 270000")}
        {fusha("fundMadh", `${LLOJET_E_SERVISIT[1].emri} i fundit në (km)`, "p.sh. 200000")}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" onClick={onHide}>
          Anulo
        </Button>
        <Button className="btn-primary" disabled={ruhet} onClick={ruaj}>
          Ruaj
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

/**
 * The cars: rename, add, remove. Removing one does not touch its expenses - they carry an id no car
 * has any more, and an expense like that belongs to the first car (lib/makina.js), so nothing is
 * lost from the ledger or from the totals; the confirmation says where they go.
 */
function MenaxhimiIMakinave({ show, onHide, makinat, onRuaj }) {
  const dialog = useDialog();
  const [lista, setLista] = useState(makinat);
  const [ruhet, setRuhet] = useState(false);
  const ndrysho = (id, emri) => setLista((p) => p.map((m) => (m.id === id ? { ...m, emri } : m)));
  const hiq = async (m) => {
    const ok = await dialog.confirm(
      `Ta heq makinën «${m.emri || "Makina"}»? Shpenzimet e saj mbeten dhe kalojnë te makina e parë në listë.`,
      { title: "Hiq makinën" }
    );
    if (ok) setLista((p) => p.filter((x) => x.id !== m.id));
  };

  return (
    <Modal show={show} onHide={onHide} onEnter={() => setLista(makinat)} centered scrollable className="sp-modal">
      <Modal.Header closeButton>
        <Modal.Title>Makinat</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="fcp-modal-hint">
          Kur keni më shumë se një makinë, te mbushja, servisi dhe shpenzimet e tjera të makinës zgjidhni cilës i
          takojnë, dhe faqja i tregon veç e veç. Secila makinë ka cilësimet e veta (servisi, kilometrazha).
        </p>
        {lista.map((m, i) => (
          <div key={m.id} className="d-flex align-items-center gap-2 mb-2">
            <Form.Control
              type="text"
              aria-label={`Emri i makinës ${i + 1}`}
              placeholder="p.sh. Caddy"
              value={m.emri || ""}
              onChange={(e) => ndrysho(m.id, e.target.value)}
            />
            <Button variant="outline-light" size="sm" aria-label="Hiq makinën" disabled={lista.length === 1} onClick={() => hiq(m)}>
              <Trash2 size={14} />
            </Button>
          </div>
        ))}
        <Button
          variant="outline-light"
          size="sm"
          onClick={() => setLista((p) => [...p, { id: makeId("makina"), emri: `Makina ${p.length + 1}` }])}
        >
          <Plus size={14} className="me-1" /> Shto makinë
        </Button>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" onClick={onHide}>
          Anulo
        </Button>
        <Button
          className="btn-primary"
          disabled={ruhet}
          onClick={async () => {
            setRuhet(true);
            try {
              await onRuaj(lista.map((m) => ({ ...m, emri: (m.emri || "").trim() || "Makina" })));
            } finally {
              setRuhet(false);
            }
          }}
        >
          Ruaj
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

/**
 * Which categories are the car's. Fuel is always in and not offered. Ticking a parent counts its
 * subcategories too (`kategoriteEMakines`), so «Transport» would also take the bus fare - which is
 * why the starters are the car's own subcategories rather than the whole of «Transport».
 */
function ZgjedhjaEKategorive({ show, onHide, categories, karburanti, zgjedhura, onRuaj }) {
  const [lista, setLista] = useState(zgjedhura);
  const [ruhet, setRuhet] = useState(false);
  const pema = useMemo(
    () =>
      pemaKategorive(categories.filter((c) => c.lloji === "shpenzim" && !eshteArkivuar(categories, c.id))).filter(
        (k) => k.id !== karburanti
      ),
    [categories, karburanti]
  );
  const ndrysho = (id, po) => setLista((prev) => (po ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)));
  const rresht = (c, nen = false) => (
    <Form.Check
      key={c.id}
      type="checkbox"
      id={`mk-${c.id}`}
      className={nen ? "ms-4" : "fw-semibold"}
      label={c.emri}
      checked={lista.includes(c.id)}
      onChange={(e) => ndrysho(c.id, e.target.checked)}
    />
  );

  return (
    <Modal show={show} onHide={onHide} onEnter={() => setLista(zgjedhura)} centered scrollable className="sp-modal">
      <Modal.Header closeButton>
        <Modal.Title>Kategoritë e makinës</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="fcp-modal-hint">
          Shpenzimet në këto kategori numërohen te «Makina gjithsej» dhe te lista e shpenzimeve të tjera. Karburanti
          numërohet gjithmonë. Një kategori kryesore e merr me vete edhe nënkategoritë.
        </p>
        {pema.map((k) => (
          <div key={k.id} className="mb-2">
            {rresht(k)}
            {(k.femijet || []).filter((f) => f.id !== karburanti).map((f) => rresht(f, true))}
          </div>
        ))}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" onClick={onHide}>
          Anulo
        </Button>
        <Button
          className="btn-primary"
          disabled={ruhet}
          onClick={async () => {
            setRuhet(true);
            try {
              await onRuaj(lista);
            } finally {
              setRuhet(false);
            }
          }}
        >
          Ruaj
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default Makina;
