import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Form, Modal } from "react-bootstrap";
import {
  ArrowRightLeft, Wallet, Receipt, Users, Tags, ClipboardList, PiggyBank, Target, Repeat, Plane, Car, BarChart3,
  FileText, CalendarRange, MapPin, Settings, DatabaseBackup, FileSpreadsheet, BookOpen, LayoutDashboard, Pencil,
  ChevronUp, ChevronDown,
} from "lucide-react";
import { idetEZgjedhura, rreshtatERedaktorit, veprimetSipasGrupeve, zhvendos } from "../lib/veprimetShpejta";

const IKONAT = {
  transaksionet: ArrowRightLeft, llogarite: Wallet, borxhet: Receipt, grupet: Users, kategorite: Tags,
  planifikuara: ClipboardList, buxhetet: PiggyBank, qellimet: Target, "te-perseritura": Repeat, udhetimet: Plane,
  makina: Car, statistikat: BarChart3, raportet: FileText, viti: CalendarRange, vendet: MapPin, cilesimet: Settings,
  "te-dhena": DatabaseBackup, "importo-csv": FileSpreadsheet, udhezuesi: BookOpen,
};

/**
 * «Veprimet e Shpejta»: the chosen tiles under the menu's headings, each with one small figure
 * when there is something worth saying (`shifrat[id] = { teksti, toni }`, toni "neg" / "warn"),
 * and «Ndrysho» to choose and order them. The choice is saved on the profile, so it syncs.
 */
function VeprimetShpejta({ profile, shifrat = {}, onRuaj }) {
  const [redakto, setRedakto] = useState(false);
  const grupet = veprimetSipasGrupeve(profile);

  return (
    <section className="my-4">
      <div className="d-flex align-items-center justify-content-between">
        <h2 className="fcp-section-title mb-0">
          <LayoutDashboard size={20} className="text-primary" />
          Veprimet e Shpejta
        </h2>
        <Button variant="outline-light" size="sm" onClick={() => setRedakto(true)}>
          <Pencil size={13} className="me-1" /> Ndrysho
        </Button>
      </div>
      {grupet.length === 0 && (
        <p className="fcp-row-sub mt-3">Asnjë pllakë e zgjedhur - shtypni «Ndrysho» për t'i zgjedhur.</p>
      )}
      {grupet.map((g) => (
        <div key={g.grupi} className="quick-actions-group">
          <div className="quick-actions-group-title">{g.grupi}</div>
          <div className="quick-actions-grid">
            {g.veprimet.map((v) => {
              const Ikona = IKONAT[v.id] || LayoutDashboard;
              const shifra = shifrat[v.id];
              return (
                <Link to={v.to} className="quick-action-card" key={v.id}>
                  <div className="icon-wrapper">
                    <Ikona size={20} />
                  </div>
                  <div className="quick-action-text">
                    <span>{v.label}</span>
                    {shifra?.teksti && <small className={`quick-action-shifra ${shifra.toni || ""}`}>{shifra.teksti}</small>}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
      <RedaktoriIVeprimeve
        show={redakto}
        onHide={() => setRedakto(false)}
        ide={idetEZgjedhura(profile)}
        onRuaj={async (ide) => {
          await onRuaj(ide);
          setRedakto(false);
        }}
      />
    </section>
  );
}

/** Tick the tiles to show and move them up or down; «Rikthe» brings back the starters. */
function RedaktoriIVeprimeve({ show, onHide, ide, onRuaj }) {
  const [lista, setLista] = useState(ide);
  const [ruhet, setRuhet] = useState(false);
  const rreshtat = rreshtatERedaktorit(lista);

  const ndrysho = (id, po) => setLista((p) => (po ? [...p, id] : p.filter((x) => x !== id)));

  return (
    <Modal show={show} onHide={onHide} onEnter={() => setLista(ide)} centered scrollable className="sp-modal">
      <Modal.Header closeButton>
        <Modal.Title>Veprimet e shpejta</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="fcp-modal-hint">
          Zgjidhni cilat pllaka dalin në ballinë dhe me shigjetat u ndërroni radhën. Në ballinë dalin të grupuara si
          menyja.
        </p>
        {rreshtat.map((r) => {
          const i = lista.indexOf(r.id);
          return (
            <div key={r.id} className="d-flex align-items-center gap-2 py-1">
              <Form.Check
                type="checkbox"
                id={`vs-${r.id}`}
                className="flex-grow-1"
                label={
                  <>
                    {r.label} <small className="text-muted">· {r.grupi}</small>
                  </>
                }
                checked={r.zgjedhur}
                onChange={(e) => ndrysho(r.id, e.target.checked)}
              />
              {r.zgjedhur && (
                <>
                  <Button
                    variant="outline-light"
                    size="sm"
                    aria-label={`Ngrije ${r.label}`}
                    disabled={i === 0}
                    onClick={() => setLista((p) => zhvendos(p, r.id, -1))}
                  >
                    <ChevronUp size={14} />
                  </Button>
                  <Button
                    variant="outline-light"
                    size="sm"
                    aria-label={`Ule ${r.label}`}
                    disabled={i === lista.length - 1}
                    onClick={() => setLista((p) => zhvendos(p, r.id, 1))}
                  >
                    <ChevronDown size={14} />
                  </Button>
                </>
              )}
            </div>
          );
        })}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" className="me-auto" onClick={() => setLista(idetEZgjedhura({}))}>
          Rikthe parazgjedhjet
        </Button>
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

export default VeprimetShpejta;
