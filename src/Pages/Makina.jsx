import { useMemo, useState } from "react";
import { Container, Row, Col, Button, Modal, Form } from "react-bootstrap";
import { Car, Fuel, Gauge, Route, Plus, Wrench, BarChart3, Droplets, Tags } from "lucide-react";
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
import { emriIPlote, eshteArkivuar, pemaKategorive } from "../lib/kategorite";
import { getIcon } from "../lib/icons";
import { formatDate, formatNumber, plainAmount, todayISO } from "../lib/format";
import { MONTHS_SHORT } from "../lib/options";
import {
  karburantiId, mbushjet, permbledhjaKarburantit, shpenzimetEMakines, shpenzimetMujore, shpenzimetTjera,
  zgjedhjaEKategorive,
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
  const { transactions, categories, profile, loading, money, simboli, llogariaKryesore, saveProfile } = useData();
  const [zgjedhKategorite, setZgjedhKategorite] = useState(false);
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

  // What the car costs per kilometre all in: everything the car took over the kilometres the fills
  // recorded in the same period. Only shown when the period has kilometres at all.
  const kostoTotalePerKm = p.km > 0 ? shpenzimet.gjithsej / p.km : null;

  const rows = lista.map((m) => ({
    ID: m.tx.id,
    Data: formatDate(m.tx.data),
    Përshkrimi: m.tx.pershkrimi || emriIPlote(categories, m.tx.kategoriaId),
    Litra: m.litra ? numer(m.litra, 2) : "",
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
    setForma({ lloji: "shpenzim", kategoriaId: zgjedhura[0] || "", llogariaId: llogariaKryesore?.id || "" });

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
              onClick={() => setForma({ lloji: "shpenzim", kategoriaId: karburantiId(profile), llogariaId: llogariaKryesore?.id || "" })}
            >
              <Plus size={16} className="me-1" /> Mbushje e Re
            </Button>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <Button variant="outline-light" size="sm" onClick={shpenzimTjeter}>
              <Wrench size={14} className="me-1" /> Shpenzim Tjetër (servis, parkim, sigurim…)
            </Button>
            <Button variant="outline-light" size="sm" onClick={() => setZgjedhKategorite(true)}>
              <Tags size={14} className="me-1" /> Kategoritë e makinës ({zgjedhura.length + 1})
            </Button>
          </div>

          <div className="fcp-makina-periudha mb-3">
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
              await saveProfile({ kategoriteMakines: [karburantiId(profile), ...lista] });
              setZgjedhKategorite(false);
            }}
          />

          <ShtoTransaksionin show={Boolean(forma)} onHide={() => setForma(null)} initial={forma} />
        </Container>
      </main>

      <Footer />
    </div>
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
