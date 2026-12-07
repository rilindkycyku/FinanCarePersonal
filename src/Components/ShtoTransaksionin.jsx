import { useEffect, useMemo, useRef, useState } from "react";
import { Modal, Button, Form, Row, Col, Alert } from "react-bootstrap";
import { TrendingUp, TrendingDown, ArrowRightLeft, Wand2, Plane, Split, Plus, X } from "lucide-react";
import { useData } from "../Context/DataContext";
import MonedhaTjeter from "./MonedhaTjeter";
import VleraInput from "./VleraInput";
import EtiketaFusha from "./EtiketaFusha";
import ZgjedhesiKategorive from "./ZgjedhesiKategorive";
import Zgjedhesi from "./Zgjedhesi";
import { opsionetLlogarive } from "../lib/opsionet";
import FaturaFusha from "./Faturat/FaturaFusha";
import VendndodhjaFusha from "./VendndodhjaFusha";
import Ndihme from "./Ndihme";
import { makeId, sinkronizoFaturat, STORES } from "../lib/db";
import { currencySymbol, formatDate, formatMoney, formatNumber, toNumber, todayISO } from "../lib/format";
import { etiketatE, pastroEtiketat, perdorimiEtiketave } from "../lib/etiketat";
import {
  RITMI_MUJOR, convertedAmount, currencyFields, dailyLimit, goalProgress, ndajFaturen, pjesetENdarjes,
} from "../lib/finance";
import { njofto, njoftoListen } from "../lib/njoftimet";
import { mesoRregullen, sugjeroKategorine } from "../lib/rregullat";
import { paralajmerimetPasTransaksionit } from "../lib/paralajmerimet";
import { emriIPlote, kategoriTeHapura, kategoriaMujore } from "../lib/kategorite";
import { pastroVendndodhjen } from "../lib/vendndodhjet";
import { aplikoUdhetimin, udhetimiPerFormular } from "../lib/udhetimet";
import { debtTypeMeta } from "../lib/options";
import {
  cmimiILitrit, eshteIMakines, eshteKarburant, eshteServis, listaEMakinave, LLOJET_E_SERVISIT, litratNgaCmimi,
  metodaKonsumit, parashikimiIMbushjes, pastroKarburantin, pastroServisin, profiliIMakines, transaksionetEMakines,
} from "../lib/makina";
import { VEPRIMET_E_BORXHIT, kategoriaPerVeprimin, perditesoLidhjen, regjistroNeBorxh, sugjeroBorxhet, veprimiIBorxhit } from "../lib/huat";
import "./ModalForms.css";

const TYPE_BUTTONS = [
  { value: "hyrje", label: "Hyrje", icon: TrendingUp },
  { value: "shpenzim", label: "Shpenzim", icon: TrendingDown },
  { value: "transfer", label: "Transfer", icon: ArrowRightLeft },
];

const blank = (lloji = "shpenzim") => ({
  data: todayISO(),
  lloji,
  vlera: "",
  llogariaId: "",
  llogariaDestinacionId: "",
  kategoriaId: "",
  pershkrimi: "",
  shenim: "",
  qellimiId: "",
  etiketat: [],
  monedhaOrigjinale: "",
  kursi: "",
  // Only ever set to "mujor"; daily is the default and is not worth storing.
  ritmi: null,
  // Form-only, never saved - see `meRitminEKategorise`.
  ritmiPrekur: false,
  ritmiAuto: null,
  // `{ lat, lng, saktesia, emri }` once the user presses the location button - see vendndodhjet.js.
  vendndodhja: null,
  // A refuel's litres and trip kilometres (makina.js). The price per litre is form-only: whichever of
  // litres / price was typed last is the one kept (`karburantiNga`), and the other is worked out
  // from the amount, so the driver types what the pump or the sign in front of them shows.
  karburantiLitra: "",
  karburantiCmimi: "",
  karburantiKm: "",
  karburantiNga: "litra",
  // The odometer typed at a fill (optional) - what moves the service reminder on (makina.js).
  karburantiOdometri: "",
  // A service expense: which service it was and the odometer at the time (makina.js).
  servisiVogel: false,
  servisiMadh: false,
  servisiKm: "",
  // Which car a car expense belongs to, when there is more than one (makina.js); "" = the first.
  makinaId: "",
});

/** The form's "hua / borxh me dikë" section, closed - see huat.js. */
const LIDHJA_BOSH = { aktiv: false, veprimi: "", emri: "", borxhiId: "" };

/** What a linked transaction is called when the user leaves the description empty. */
const PERSHKRIMI_SIPAS_VEPRIMIT = {
  jap: "Hua e dhënë",
  kthej: "Pagesë borxhi",
  kthim: "Kthim borxhi",
  marr: "Hua e marrë",
};

/**
 * Add/edit one transaction. A `transfer` moves money between two of the user's own accounts, so
 * it takes a destination account instead of a category and is deliberately excluded from income
 * and expense totals everywhere (see finance.js).
 *
 * `initial` switches the modal to edit mode; `fikseLloji` locks the type and `qellimiFiksuar` /
 * `destinacioniFillestar` preset the goal and target account (used by the savings-goal
 * contribution flow, which always books a transfer into the goal's account).
 */
function ShtoTransaksionin({
  show,
  onHide,
  initial,
  llojiFillestar = "shpenzim",
  fikseLloji,
  qellimiFiksuar,
  destinacioniFillestar,
  udhetimiFiksuar,
}) {
  const { accounts, categories, goals, budgets, transactions, planet, recurring, faturat, borxhet, save, saveMany, saveProfile,
    reload, profile, monedha, simboli, money, njeLlogari, llogariaKryesore, sipasPeriudhes, udhetimet } = useData();
  const [tx, vendosTx] = useState(blank(llojiFillestar));

  /**
   * Every change to the form goes through here, so a category marked «Shpenzimet e reja janë
   * mujore» (`kategoriaMujore`) ticks the monthly box whichever way it was chosen - by hand, by the
   * suggestion from the description, by a loan action or from a scanned coupon - without each of
   * those paths having to remember it.
   *
   * Two form-only fields keep it from fighting the person: `ritmiPrekur` (the box was touched by
   * hand, after which the category no longer has a say) and `ritmiAuto` (the category that ticked
   * it, so moving to an ordinary category unticks only what a category ticked - not a box ticked by
   * «I dhashë hua»). Neither is saved: the record is written field by field in `handleSave`.
   */
  const meRitminEKategorise = (prev, next) => {
    if (next.kategoriaId === prev.kategoriaId && next.lloji === prev.lloji) return next;
    if (next.ritmiPrekur) return next;
    const kategoria = next.lloji === "shpenzim" ? kategoriaMujore(categories, next.kategoriaId) : null;
    if (kategoria) {
      return next.ritmi === RITMI_MUJOR && !next.ritmiAuto
        ? next
        : { ...next, ritmi: RITMI_MUJOR, ritmiAuto: kategoria.id };
    }
    return next.ritmiAuto ? { ...next, ritmi: null, ritmiAuto: null } : next;
  };
  const setTx = (update) =>
    vendosTx((prev) => meRitminEKategorise(prev, typeof update === "function" ? update(prev) : update));
  // Invoice photos are staged here and only written once the transaction itself is saved, so a
  // cancelled form leaves nothing behind (see sinkronizoFaturat).
  const [faturaLista, setFaturaLista] = useState([]);
  const [error, setError] = useState("");
  // The rest of a receipt split across categories: `{ id, kategoriaId, vlera }` per extra part. The
  // category at the top of the form keeps whatever is left (`ndajFaturen` in finance.js).
  const [pjeset, setPjeset] = useState([]);
  // Money lent, borrowed or returned, booked onto the person's note on the Borxhet page as the
  // transaction is saved - so nobody has to go there and nobody ends up with the same friend twice.
  const [lidhja, setLidhja] = useState(LIDHJA_BOSH);

  useEffect(() => {
    if (!show) return;
    setError("");
    setPjeset([]);
    setLidhja(LIDHJA_BOSH);
    setFaturaLista(initial ? faturat.filter((f) => f.transaksioniId === initial.id) : []);
    if (initial) {
      // In single-account mode the pickers are hidden, so an id pointing at an account that no
      // longer exists could never be corrected by hand - it falls back to the main account.
      const exists = (id) => accounts.some((a) => a.id === id);
      const fixed = (id) => (njeLlogari && id && !exists(id) ? llogariaKryesore?.id || "" : id);
      vendosTx({
        ...blank(initial.lloji),
        ...initial,
        // A record billed in another currency is edited in that currency, not in the stored one.
        vlera: String((initial.monedhaOrigjinale ? initial.vleraOrigjinale : initial.vlera) ?? ""),
        monedhaOrigjinale: initial.monedhaOrigjinale || "",
        kursi: initial.kursi ? String(initial.kursi) : "",
        llogariaId: fixed(initial.llogariaId),
        llogariaDestinacionId: fixed(initial.llogariaDestinacionId || ""),
        kategoriaId: initial.kategoriaId || "",
        qellimiId: initial.qellimiId || "",
        pershkrimi: initial.pershkrimi || "",
        shenim: initial.shenim || "",
        // Cleaned on the way in as well as on the way out, so a record that predates tags (or one
        // restored from a hand-edited backup) opens as untagged instead of breaking the field.
        etiketat: etiketatE(initial),
        // `jashteLimitit` is the name this shipped under for two releases.
        ritmi: initial.ritmi || (initial.jashteLimitit === true ? RITMI_MUJOR : null),
        vendndodhja: pastroVendndodhjen(initial.vendndodhja),
        karburantiLitra: initial.karburanti?.litra ? String(initial.karburanti.litra) : "",
        karburantiCmimi: "",
        karburantiKm: initial.karburanti?.km ? String(initial.karburanti.km) : "",
        karburantiNga: "litra",
        karburantiOdometri: initial.karburanti?.odometri ? String(initial.karburanti.odometri) : "",
        servisiVogel: initial.servisi?.vogel === true,
        servisiMadh: initial.servisi?.madh === true,
        servisiKm: initial.servisi?.km ? String(initial.servisi.km) : "",
        makinaId: initial.makinaId || "",
        ritmiPrekur: false,
        ritmiAuto: null,
      });
      // An edit opens exactly as it was saved. Something new that merely arrives filled in - a
      // scanned coupon, a copy - starts from its category like any other new expense.
      if (!initial.id) vendosTx((prev) => meRitminEKategorise({ ...prev, kategoriaId: null }, prev));
      return;
    }
    // New transaction: preselect the goal, when contributing, and the account only where there is
    // no real choice to make.
    const aktive = accounts.filter((a) => !a.arkivuar);
    /**
     * During a trip's days a new expense opens already carrying the trip's tag, in the currency of
     * the place - the whole point of trips is that nobody has to remember to do either on the
     * fifth coffee of the day. Opened from a trip's own page, the trip is fixed instead, and the
     * date moves into it when today is past its end (a receipt found in a pocket after coming home).
     */
    const meUdhetimin = (fushat) => {
      const u = udhetimiFiksuar || udhetimiPerFormular(udhetimet, fushat);
      if (!u) return { ...fushat, udhetimiAuto: null, udhetimiHequr: null };
      const data = udhetimiFiksuar && fushat.data > u.dataMbarimit ? u.dataFillimit : fushat.data;
      return {
        ...fushat,
        data,
        ...aplikoUdhetimin(fushat, null, u, profile.kurset),
        udhetimiAuto: u.id,
        udhetimiHequr: null,
      };
    };
    if (njeLlogari) {
      // One account holds everything, so a contribution to a savings goal stays inside it: the
      // transfer is booked with the same account on both ends and moves no money (finance.js).
      const kryesore = llogariaKryesore?.id || "";
      setTx(
        meUdhetimin({
          ...blank(llojiFillestar),
          llogariaId: kryesore,
          llogariaDestinacionId: llojiFillestar === "transfer" ? kryesore : "",
          qellimiId: qellimiFiksuar || "",
        })
      );
      return;
    }
    const destinacioni =
      llojiFillestar === "transfer"
        ? destinacioniFillestar || aktive.find((a) => a.id !== aktive[0]?.id)?.id || ""
        : "";
    // The account is left empty on purpose. It used to be filled in from two kinds of memory - the
    // account last used for this type, and the one usually paid with for the chosen category - and
    // both were right often enough to stop being read: the field arrived already answered, so the
    // one time the coffee was paid by card instead of cash it was booked to the wrong account
    // without anyone looking at it. A wrong account is quiet, too: the totals stay correct, only
    // the two balances drift apart, and it surfaces weeks later as a reconciliation that will not
    // close. Nothing here is faster to fix than it is to choose, so it is chosen every time.
    //
    // Two cases are still filled in, because neither is a choice: a single active account has no
    // alternative, and a transfer into a fixed destination (a goal's savings account) must start
    // somewhere that is not that same account, or it would be the no-op transfer the form rejects
    // below anyway.
    const zgjidhVetiu = Boolean(destinacioni) || aktive.length <= 1;
    setTx(
      meUdhetimin({
        ...blank(llojiFillestar),
        llogariaId: zgjidhVetiu
          ? (destinacioni ? aktive.find((a) => a.id !== destinacioni)?.id : aktive[0]?.id) || ""
          : "",
        llogariaDestinacionId: destinacioni,
        qellimiId: qellimiFiksuar || "",
      })
    );
    // `udhetimet` and the remembered rates are read only when a new form opens; the ledger reloads
    // them together with the accounts listed here, so they need no trigger of their own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, initial, llojiFillestar, qellimiFiksuar, destinacioniFillestar, accounts, faturat, njeLlogari, llogariaKryesore, udhetimiFiksuar]);

  /**
   * A new transaction whose date or type changes may move in or out of a trip: dated back into the
   * holiday it picks the trip up, switched to income it drops it (lib/udhetimet.js says why). Only
   * what the trip put there moves - `aplikoUdhetimin` - and a trip the user took off by hand stays
   * off. An edit is never retagged behind the user's back, and neither is a form opened from a
   * trip's own page.
   */
  const rifreskoUdhetimin = (prev, next) => {
    if (initial?.id || udhetimiFiksuar) return next;
    let iRi = udhetimiPerFormular(udhetimet, next);
    if (iRi && iRi.id === prev.udhetimiHequr) iRi = null;
    const vjeter = udhetimet.find((u) => u.id === prev.udhetimiAuto) || null;
    if ((iRi?.id ?? null) === (vjeter?.id ?? null)) return next;
    return { ...next, ...aplikoUdhetimin(next, vjeter, iRi, profile.kurset), udhetimiAuto: iRi?.id ?? null };
  };

  const udhetimiIVene = useMemo(
    () => udhetimet.find((u) => u.id === tx.udhetimiAuto) || null,
    [udhetimet, tx.udhetimiAuto]
  );

  const shtoPjese = () => setPjeset((prev) => [...prev, { id: makeId("pj"), kategoriaId: "", vlera: "" }]);
  const ndryshoPjesen = (id, fushat) => setPjeset((prev) => prev.map((p) => (p.id === id ? { ...p, ...fushat } : p)));
  const hiqPjesen = (id) => setPjeset((prev) => prev.filter((p) => p.id !== id));
  // In the currency the receipt was billed in, because that is what the parts are typed in.
  const mbetjaEPjeseve = toNumber(tx.vlera) - pjeset.reduce((sum, p) => sum + toNumber(p.vlera), 0);
  // An existing row that came out of a split says so, with the receipt it came from.
  const ndarjaEkzistuese = useMemo(() => (initial?.id ? pjesetENdarjes(transactions, initial) : []), [transactions, initial]);

  const hiqUdhetimin = () =>
    setTx((prev) => ({
      ...prev,
      ...aplikoUdhetimin(prev, udhetimiIVene, null),
      udhetimiAuto: null,
      udhetimiHequr: udhetimiIVene?.id ?? null,
    }));

  const aktive = useMemo(() => accounts.filter((a) => !a.arkivuar), [accounts]);

  // Only for the hint under the field ("there are none for this direction"), so it counts what the
  // picker would actually offer rather than what the store holds.
  const kategoriteERelevante = useMemo(
    () => kategoriTeHapura(categories).filter((c) => c.lloji === tx.lloji),
    [categories, tx.lloji]
  );

  // Completed goals are dropped from the picker, except the one already attached to the
  // transaction being edited - otherwise reopening an old contribution would silently lose its tag.
  const qellimetAktive = useMemo(
    () =>
      goals
        .map((g) => goalProgress(g, transactions))
        .filter((g) => !g.perfunduar || g.id === tx.qellimiId),
    [goals, transactions, tx.qellimiId]
  );

  // Every tag already in use, most used first. There is no store of tags to read: the ones offered
  // under the field are simply the ones other transactions carry (etiketat.js).
  const etiketatEPerdorura = useMemo(() => perdorimiEtiketave(transactions), [transactions]);

  // The amounts this category has actually been booked for before, most common first - a coffee or
  // a bus fare is almost always one of the same two or three figures, and tapping one beats typing
  // it out again. Only offered once the category has at least three prior transactions to draw the
  // pattern from, so a category used once or twice does not turn its only two data points into
  // "shortcuts".
  const shumatEShpeshta = useMemo(() => {
    if (!tx.kategoriaId) return [];
    const shumat = transactions
      .filter((t) => t.kategoriaId === tx.kategoriaId && t.id !== tx.id && t.vlera > 0)
      .map((t) => Math.round(t.vlera * 100) / 100);
    if (shumat.length < 3) return [];
    const numerimi = new Map();
    shumat.forEach((v) => numerimi.set(v, (numerimi.get(v) || 0) + 1));
    return [...numerimi.entries()]
      .sort((a, b) => b[1] - a[1] || a[0] - b[0])
      .slice(0, 4)
      .map(([v]) => v);
  }, [transactions, tx.kategoriaId, tx.id]);

  const isTransfer = tx.lloji === "transfer";

  // With a single account there is nowhere to transfer to, so the type is dropped from the toggle
  // (the savings-goal contribution still opens as a transfer, with the type locked).
  const llojet = useMemo(
    () => (njeLlogari ? TYPE_BUTTONS.filter((t) => t.value !== "transfer") : TYPE_BUTTONS),
    [njeLlogari]
  );

  const setField = (name, value) => setTx((prev) => ({ ...prev, [name]: value }));

  const kategoriaRef = useRef(null);
  const llogariaRef = useRef(null);

  /** The amount input's id - `controlId` on its Form.Group is what puts it there. Compared by id
   * rather than by ref because `VleraInput` owns its input and does not hand one back. */
  const ID_VLERES = "tx-vlera";

  /** Whether this expense belongs to the month rather than to today - the purchase's own answer,
   * since the same category holds both the weekly shop and the once-a-season stock-up. */
  const mujorTani = tx.ritmi === RITMI_MUJOR;
  const meKarburant = tx.lloji === "shpenzim" && eshteKarburant(categories, tx.kategoriaId, profile);
  const vleraNumer = toNumber(tx.vlera);
  const litratTani = tx.karburantiNga === "cmimi" ? litratNgaCmimi(vleraNumer, tx.karburantiCmimi) : tx.karburantiLitra;
  const cmimiTani = tx.karburantiNga === "litra" ? cmimiILitrit(vleraNumer, tx.karburantiLitra) : tx.karburantiCmimi;
  // Under "paraprake" the km typed now are the road the previous fill covered, so the figures shown
  // are that fill's (makina.js) - the bug this fixes showed 51 L / 185 km as 27,8 L/100 km.
  // Several cars: the expense's car, and the preview reads only that car's fills with its settings.
  const makinat = listaEMakinave(profile);
  const meMakine = tx.lloji === "shpenzim" && eshteIMakines(categories, tx.kategoriaId, profile);
  const makinaTani = makinat.find((m) => m.id === tx.makinaId) || makinat[0];
  const profiliMakines = profiliIMakines(profile, makinaTani);
  const shifratKarburantit = meKarburant
    ? parashikimiIMbushjes(transaksionetEMakines(transactions, categories, profile, makinaTani.id), categories, profiliMakines, {
        id: tx.id, data: tx.data, krijuar: tx.krijuar, vlera: vleraNumer, litra: litratTani, km: tx.karburantiKm,
      })
    : null;
  const kmTeParaprakja = metodaKonsumit(profiliMakines) === "paraprake";
  const meServis = tx.lloji === "shpenzim" && eshteServis(categories, tx.kategoriaId, profile);

  const veprimiBorxhit = isTransfer ? null : veprimiIBorxhit(tx.lloji, lidhja.veprimi);
  // A note picked for one direction stops counting once the type or the action points the other way.
  const borxhiIZgjedhur = borxhet.find(
    (d) => d.id === lidhja.borxhiId && debtTypeMeta(d.lloji).drejtimi === veprimiBorxhit?.drejtimi
  );
  const sugjerimetEBorxhit = useMemo(
    () => (lidhja.aktiv && veprimiBorxhit ? sugjeroBorxhet(borxhet, lidhja.emri, veprimiBorxhit.drejtimi).slice(0, 3) : []),
    [lidhja.aktiv, lidhja.emri, veprimiBorxhit, borxhet]
  );
  // An edit of a transaction a note already counts: shown, and kept in step on save, not re-asked.
  const borxhiILidhur = tx.borxhiId ? borxhet.find((d) => d.id === tx.borxhiId) : null;

  /**
   * Lending money is not a day's spending - the case that started this - so choosing it marks the
   * expense monthly as well (the checkbox right above shows it and can undo it). Paying back a debt
   * is the same: the instalment covers the month, and charging it to the day it was paid showed a
   * blown limit on every payday.
   */
  const zgjidhVeprimin = (value) => {
    setLidhja((prev) => ({ ...prev, aktiv: true, veprimi: value }));
    const veprimi = veprimiIBorxhit(tx.lloji, value);
    if (veprimi?.value === "jap" || veprimi?.value === "kthej") setField("ritmi", RITMI_MUJOR);
    // «Hua e Dhënë», «Hua e Marrë» and the two return categories - so the category is not one more
    // thing to look for after the action already said what this is.
    const kategoria = kategoriaPerVeprimin(veprimi, tx.kategoriaId, categories);
    if (kategoria) setField("kategoriaId", kategoria);
  };

  const zgjidhBorxhin = (d) => {
    setLidhja((prev) => ({ ...prev, borxhiId: d.id }));
    // Money coming back is income under the note's own category, when it has a fitting one.
    if (!tx.kategoriaId && d.kategoriaId && categories.some((c) => c.id === d.kategoriaId && c.lloji === tx.lloji)) {
      setField("kategoriaId", d.kategoriaId);
    }
  };

  /**
   * Enter on the amount walks to the account, then the category, instead of saving. Both are
   * things the form cannot be saved without, so Enter there was only ever bouncing off one of the
   * two "zgjidhni ..." errors - on a phone the key is right under the keypad that was just used.
   * With multiple accounts and none chosen yet, the walk stops at the account picker first (it
   * used to skip straight to the category, leaving whichever account happened to be preselected
   * unreviewed); once an account is in place, the same Enter carries on to the category exactly as
   * before. With nothing chosen yet a picker opens outright; where a choice is already in place the
   * field only takes focus, so a second Enter still opens it and neither choice is ever reopened
   * over the user's head.
   */
  const enterTeKategoria = (e) => {
    if (e.key !== "Enter" || isTransfer) return;
    e.preventDefault();
    if (!njeLlogari && !tx.llogariaId) {
      llogariaRef.current?.hap();
      return;
    }
    if (tx.kategoriaId) kategoriaRef.current?.focus();
    else kategoriaRef.current?.hap();
  };

  /**
   * The same walk, for the phone - where the key above is never delivered at all.
   *
   * «next» on a phone keypad is not a key press. Android hands it to the browser as an editor
   * action and the browser moves focus to the next *editable* field itself, dispatching nothing
   * the page can listen for. The category opens a dialog rather than being a `<select>`, so it is
   * a button; a button is not an editable field; the walk steps straight over it and lands on
   * Përshkrimi, leaving the one field the form cannot be saved without empty behind the user.
   * (`enterKeyHint="go"`, which should have turned that action into a real Enter, does not on
   * every keyboard - so the arrival is caught here instead of the key.)
   *
   * Three things have to hold, and together they describe only that walk: focus came straight
   * from the amount, no finger landed on Përshkrimi to put it there, and there is still a category
   * to go to. A deliberate tap is always left alone.
   *
   * It stops at the picker, exactly where Enter stops on a desktop - the two keys should not lead
   * to two different places, and a form that carried on focusing fields by itself would be typing
   * on the user's behalf.
   */
  const prekjaPershkrimit = useRef(0);

  const fokusiIPershkrimit = (e) => {
    if (isTransfer || tx.kategoriaId) return;
    if (e.relatedTarget?.id !== ID_VLERES) return;
    if (Date.now() - prekjaPershkrimit.current < 700) return;
    // The keypad is still up for the field the user is being taken out of, and it would sit over
    // the dialog that is about to open.
    e.target.blur();
    if (!njeLlogari && !tx.llogariaId) {
      llogariaRef.current?.hap();
      return;
    }
    kategoriaRef.current?.hap();
  };

  /**
   * Typing a description fills the category in from what was picked for that shop last time - but
   * only while the field is still empty, so a suggestion can never overwrite a deliberate choice.
   * `sugjeruar` is what tells the hint below the field to appear, and it goes as soon as the user
   * picks anything themselves.
   */
  const ndryshoPershkrimin = (value) => {
    setTx((prev) => {
      if (prev.kategoriaId && !prev.sugjeruar) return { ...prev, pershkrimi: value };
      const propozimi = sugjeroKategorine(value, profile, categories, prev.lloji);
      return {
        ...prev,
        pershkrimi: value,
        kategoriaId: propozimi || (prev.sugjeruar ? "" : prev.kategoriaId),
        sugjeruar: Boolean(propozimi),
      };
    });
  };

  const changeType = (lloji) => {
    setTx((prev) => {
      // Categories belong to exactly one direction, so a category picked for the previous type
      // would be invalid - clear it unless it happens to fit the new one.
      const keepCategory = categories.find((c) => c.id === prev.kategoriaId)?.lloji === lloji;
      return rifreskoUdhetimin(prev, {
        ...prev,
        lloji,
        kategoriaId: keepCategory ? prev.kategoriaId : "",
        llogariaDestinacionId:
          lloji === "transfer"
            ? prev.llogariaDestinacionId || aktive.find((a) => a.id !== prev.llogariaId)?.id || ""
            : "",
        qellimiId: lloji === "hyrje" ? "" : prev.qellimiId,
      });
    });
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    // The form's `vlera` field holds the amount as billed, which is what gets kept as the original.
    const monedhat = currencyFields({ ...tx, vleraOrigjinale: tx.vlera }, monedha);
    // What the user typed is in the billing currency; what gets stored is the converted amount.
    const vlera = monedhat.monedhaOrigjinale ? convertedAmount(tx.vlera, tx.kursi) : toNumber(tx.vlera);

    if (!tx.data) return setError("Data është e detyrueshme.");
    if (monedhat.monedhaOrigjinale && !(toNumber(tx.kursi) > 0)) {
      return setError("Shkruani kursin e këmbimit për monedhën e zgjedhur.");
    }
    if (!(vlera > 0)) return setError("Vlera duhet të jetë një numër më i madh se zero.");
    if (!tx.llogariaId) return setError(isTransfer ? "Zgjidhni llogarinë burim." : "Zgjidhni llogarinë.");
    if (isTransfer && !tx.llogariaDestinacionId) return setError("Zgjidhni llogarinë e destinacionit.");
    // Same account on both ends is a no-op transfer - rejected, except in single-account mode where
    // it is exactly how a goal contribution is earmarked without the money leaving the account.
    if (isTransfer && !njeLlogari && tx.llogariaDestinacionId === tx.llogariaId) {
      return setError("Llogaria e destinacionit duhet të jetë e ndryshme nga burimi.");
    }
    if (!isTransfer && !tx.kategoriaId) return setError("Zgjidhni kategorinë.");
    const lidhjeERe = lidhja.aktiv && Boolean(veprimiBorxhit) && !tx.borxhiId;
    if (lidhjeERe && pjeset.length > 0) {
      return setError("Një faturë e ndarë në kategori nuk mund të lidhet me një borxh - ruajeni pa ndarje.");
    }

    setError("");

    const borxhiIdRi = lidhjeERe ? borxhiIZgjedhur?.id || makeId("debt") : null;
    const emriIPersonit = borxhiIZgjedhur ? borxhiIZgjedhur.kreditori || borxhiIZgjedhur.emri : lidhja.emri.trim();

    const rekordi = {
      // Fixed before the write so the pictures can be attached to it right after.
      id: tx.id || makeId("tx"),
      data: tx.data,
      lloji: tx.lloji,
      vlera,
      llogariaId: tx.llogariaId,
      llogariaDestinacionId: isTransfer ? tx.llogariaDestinacionId : null,
      kategoriaId: isTransfer ? null : tx.kategoriaId,
      pershkrimi:
        tx.pershkrimi.trim() ||
        (lidhjeERe && emriIPersonit ? `${PERSHKRIMI_SIPAS_VEPRIMIT[veprimiBorxhit.value]}: ${emriIPersonit}` : ""),
      shenim: tx.shenim.trim(),
      qellimiId: tx.qellimiId || null,
      // Cleaned rather than trusted: the field commits whatever was still half-typed when the form
      // was submitted, and that is exactly where a duplicate or an empty tag would come from.
      etiketat: pastroEtiketat(tx.etiketat),
      perseritjaId: tx.perseritjaId || null,
      // Carried through explicitly: without it, editing a payment booked against a debt note from
      // the Transaksionet page silently unlinked the two and the note stopped counting it paid.
      borxhiId: borxhiIdRi || tx.borxhiId || null,
      // Same for a planned purchase, which additionally reads its real price back off this record.
      planiId: tx.planiId || null,
      // Only ever set once: two transactions on the same date are ordered by when they were
      // entered (finance.js), so re-stamping this on an edit would move an old row to the top.
      krijuar: tx.krijuar || new Date().toISOString(),
      ritmi: tx.ritmi === RITMI_MUJOR ? RITMI_MUJOR : null,
      vendndodhja: pastroVendndodhjen(tx.vendndodhja),
      // Litres and trip kilometres of a refuel; nothing on any other expense, and nothing when both
      // were left empty - the amount alone is still a perfectly good fuel expense.
      karburanti: meKarburant ? pastroKarburantin({ litra: litratTani, km: tx.karburantiKm, odometri: tx.karburantiOdometri }) : null,
      // Which service it was and the odometer - only on a service expense, nothing when left empty.
      servisi: meServis ? pastroServisin({ vogel: tx.servisiVogel, madh: tx.servisiMadh, km: tx.servisiKm }) : null,
      // The car, only on a car's expense; with one car nothing is written unless it was already there.
      makinaId: meMakine ? (makinat.length > 1 ? makinaTani.id : tx.makinaId || null) : null,
      // Carried through like the debt link above, so editing a bill's transaction from here keeps
      // it attached to its shared-expense group.
      grupiId: tx.grupiId || null,
      // Which receipt this row was split from, kept through an edit like the links above.
      ndarjaId: tx.ndarjaId || null,
      // The ATK coupon this expense was booked from (RegjistroKuponin): its id, so the same receipt
      // scanned again is recognised instead of spent twice, and the shop's NUI and unit, which is how
      // the next coupon from there finds this visit (kuponat.js). Kept through an edit like the links above.
      kuponi: tx.kuponi || null,
      ...monedhat,
    };

    // One receipt across several categories is saved as several ordinary rows - see `ndajFaturen`.
    const ndarja = isTransfer ? { rekordet: [rekordi], gabimi: "" } : ndajFaturen(rekordi, pjeset, { makeId });
    if (ndarja.gabimi) return setError(ndarja.gabimi);
    /**
     * The other parts of a split receipt are copies of the top row, rhythm included - which is wrong
     * when the rhythm came from the top row's category: fuel and bread on one receipt are one
     * monthly and one daily expense. Unless the box was ticked or cleared by hand (then it is the
     * person's answer for the whole receipt), each part starts from its own category.
     */
    const rekordet = ndarja.rekordet.map((r, i) => {
      // The litres and kilometres describe the fill, so they stay on the top row only: a coffee
      // split off the same receipt did not burn any fuel, and a second copy would count it twice.
      if (i > 0 && r.karburanti) r = { ...r, karburanti: null };
      if (i > 0 && r.servisi) r = { ...r, servisi: null };
      if (i > 0 && r.makinaId && !eshteIMakines(categories, r.kategoriaId, profile)) r = { ...r, makinaId: null };
      if (i === 0 || tx.ritmiPrekur || tx.lloji !== "shpenzim") return r;
      const mujore = kategoriaMujore(categories, r.kategoriaId) || (!tx.ritmiAuto && r.ritmi === RITMI_MUJOR);
      return { ...r, ritmi: mujore ? RITMI_MUJOR : null };
    });

    // The person's note, written in the same batch as the money so neither exists without the other.
    let shenimiBorxhit = null;
    if (lidhjeERe) {
      const lidhur = regjistroNeBorxh({
        borxhet, rekordi, veprimi: veprimiBorxhit, borxhiId: borxhiIdRi, emri: emriIPersonit, makeId,
      });
      if (lidhur.gabimi) return setError(lidhur.gabimi);
      shenimiBorxhit = lidhur.shenimi;
    } else if (tx.borxhiId && initial?.id) {
      shenimiBorxhit = perditesoLidhjen(borxhiILidhur, rekordi);
    }

    if (rekordet.length > 1 || shenimiBorxhit) {
      await saveMany([
        ...rekordet.map((r) => [STORES.transactions, r]),
        ...(shenimiBorxhit ? [[STORES.borxhet, shenimiBorxhit]] : []),
      ]);
    } else await save(STORES.transactions, rekordi);

    // Only when *this* entry is what crossed the line: comparing the day before and after it keeps
    // the app from notifying again on every expense that follows an already-blown limit.
    if (profile.njoftimeLimiti) {
      const sot = todayISO();
      const tjeret = transactions.filter((t) => t.id !== rekordi.id);
      const bazat = {
        accounts, plans: planet, recurring, today: sot, limitiManual: profile.limitiDitor,
        objektiviKursimit: profile.objektiviKursimit,
        teArdhuratPlanifikuara: profile.teArdhuratMujore, sipasPeriudhes,
      };
      const para = dailyLimit({ ...bazat, transactions: tjeret });
      const pas = dailyLimit({ ...bazat, transactions: [...tjeret, ...rekordet] });
      if (!para.tejkaluar && pas.tejkaluar) {
        njofto(
          "Limiti ditor u tejkalua",
          `Sot keni shpenzuar ${formatMoney(pas.shpenzuarSot, monedha)} nga ${formatMoney(pas.limiti, monedha)}.`
        );
      }
    }

    // The rest of the crossings this record may have caused - a budget three quarters gone, a
    // savings goal reached. Same rule as the limit above: the ledger before and after are compared,
    // so nothing announces a state that was already true.
    // Row by row for a split receipt, each measured against the ledger with the rows before it, so a
    // budget crossed by the second part is announced once and by that part.
    rekordet.forEach((r, i) =>
      njoftoListen(
        paralajmerimetPasTransaksionit({
          profile, categories, budgets, goals, rekordi: r, monedha,
          transactions: [...transactions.filter((t) => !rekordet.some((x) => x.id === t.id)), ...rekordet.slice(0, i)],
        })
      )
    );

    // Two things the profile remembers from a saved transaction: the exchange rate, so the next
    // $ subscription starts from the one used last time, and the description → category pairing, so
    // the next "Spar" fills itself in (and so does a whole imported statement). In one write,
    // because separate `saveProfile` calls would each reload the database.
    //
    // It used to remember the account as well, per type and per category. That is gone: the form
    // asks for the account every time now (see the note where a new transaction is set up), so
    // there is nothing left to remember it for. The old `llogariaEFundit` / `llogariaKategorive`
    // maps are simply no longer read or written - profiles that carry them keep them until the
    // release after this one drops them, rather than having a shipped record rewritten underneath
    // a device that has not updated yet.
    const rregullaTeReja = mesoRregullen(profile, rekordi);
    const kursetENdryshuara = monedhat.monedhaOrigjinale
      ? { ...(profile.kurset || {}), [monedhat.monedhaOrigjinale]: monedhat.kursi }
      : profile.kurset;

    if (rregullaTeReja !== profile.rregullatKategorive || kursetENdryshuara !== profile.kurset) {
      await saveProfile({
        ...profile,
        kurset: kursetENdryshuara,
        rregullatKategorive: rregullaTeReja,
      });
    }

    // The transaction is already safe at this point, so a failure here (a full storage quota, in
    // practice) costs the photos and says so, rather than the record the user came to write.
    const kaFatura = faturaLista.length > 0 || faturat.some((f) => f.transaksioniId === rekordi.id);
    if (kaFatura) {
      try {
        await sinkronizoFaturat(rekordi.id, faturaLista);
      } catch (err) {
        return setError(
          `Transaksioni u ruajt, por fotot e faturës jo: ${err?.message || "hapësira e shfletuesit mund të jetë plot"}.`
        );
      } finally {
        await reload();
      }
    }

    onHide();
  };

  if (aktive.length === 0) {
    return (
      <Modal show={show} onHide={onHide} centered className="sp-modal">
        <Modal.Header closeButton>
          <Modal.Title>Nuk ka llogari</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0 text-muted">
            Për të regjistruar një transaksion duhet të kemi së paku një llogari aktive. Shtoni një llogari te
            faqja <strong>Llogaritë</strong>.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Mbyll
          </Button>
        </Modal.Footer>
      </Modal>
    );
  }

  return (
    // Full screen on a phone: the save button sits at the bottom of the screen instead of at the end
    // of a scroll, and the body gets every pixel between it and the title.
    <Modal show={show} onHide={onHide} centered size="lg" fullscreen="sm-down" className="sp-modal fcp-tx-modal">
      <Modal.Header closeButton>
        {/* Keyed on the id rather than on `initial`: repeating a transaction opens the form
            pre-filled from an old one but saves a new record, so it is not an edit. */}
        <Modal.Title>{initial?.id ? "Ndrysho Transaksionin" : "Transaksion i Ri"}</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSave}>
        <Modal.Body>
          {error && (
            <Alert variant="danger" className="py-2 small">
              {error}
            </Alert>
          )}

          {!fikseLloji && (
            <div
              className="fcp-type-toggle"
              style={llojet.length < TYPE_BUTTONS.length ? { gridTemplateColumns: `repeat(${llojet.length}, 1fr)` } : undefined}
            >
              {llojet.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.value}
                    type="button"
                    className={`fcp-type-btn ${t.value}${tx.lloji === t.value ? " active" : ""}`}
                    onClick={() => changeType(t.value)}
                  >
                    <Icon size={15} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}

          <Row className="g-3">
            <Form.Group as={Col} xs={7} md={6} controlId="tx-vlera">
              <Form.Label>
                Vlera <span className="text-danger">*</span>
              </Form.Label>
              <VleraInput
                value={tx.vlera}
                onChange={(vlera) => setField("vlera", vlera)}
                simboli={tx.monedhaOrigjinale ? currencySymbol(tx.monedhaOrigjinale) : simboli}
                titulliKalkulatorit="Vlera e transaksionit"
                onKeyDown={enterTeKategoria}
                autoFocus
                required
              />
              {shumatEShpeshta.length > 0 && (
                <div className="d-flex align-items-center flex-wrap gap-2 mt-2">
                  {shumatEShpeshta.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className="fcp-shuma-shpejte"
                      onClick={() => setField("vlera", String(v))}
                    >
                      {formatMoney(v, monedha)}
                    </button>
                  ))}
                </div>
              )}
            </Form.Group>

            <Form.Group as={Col} xs={5} md={6} controlId="tx-data">
              <Form.Label>
                Data <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="date"
                className="fcp-krah-vleres"
                value={tx.data}
                onChange={(e) => {
                  const data = e.target.value;
                  setTx((prev) => rifreskoUdhetimin(prev, { ...prev, data }));
                }}
                required
              />
            </Form.Group>

            {/* Single-account mode books everything into the main account, so the pickers are
                replaced by a plain line telling the user where the money is going. */}
            {njeLlogari ? (
              <Col md={12}>
                <div className="fcp-modal-hint">
                  Llogaria: <strong>{llogariaKryesore?.emri || "Llogaria kryesore"}</strong>
                  {isTransfer && " - kontributi mbetet brenda saj, bilanci nuk ndryshon."}
                </div>
              </Col>
            ) : (
              <Form.Group as={Col} xs={6} controlId="tx-llogariaid">
                <Form.Label>
                  {isTransfer ? "Nga llogaria" : "Llogaria"} <span className="text-danger">*</span>
                </Form.Label>
                <Zgjedhesi
                  ref={llogariaRef}
                  id="tx-llogariaid"
                  value={tx.llogariaId}
                  onChange={(v) => {
                    setField("llogariaId", v);
                    // The category is the other field the form cannot be saved without, so once the
                    // account is settled the walk (keyboard or phone "next") carries straight on to
                    // it rather than stopping here a second time.
                    if (!isTransfer && !tx.kategoriaId) kategoriaRef.current?.hap();
                  }}
                  opsionet={opsionetLlogarive(aktive)}
                  placeholder="Zgjidh llogarinë..."
                  titulli={isTransfer ? "Nga llogaria" : "Zgjidh llogarinë"}
                  required
                />
              </Form.Group>
            )}

            {isTransfer ? (
              !njeLlogari && (
                <Form.Group as={Col} xs={6} controlId="tx-llogariadestinacionid">
                  <Form.Label>
                    Në llogarinë <span className="text-danger">*</span>
                  </Form.Label>
                  <Zgjedhesi
                    id="tx-llogariadestinacionid"
                    value={tx.llogariaDestinacionId}
                    onChange={(v) => setField("llogariaDestinacionId", v)}
                    opsionet={opsionetLlogarive(aktive.filter((a) => a.id !== tx.llogariaId))}
                    placeholder="Zgjidh llogarinë..."
                    titulli="Në llogarinë"
                    required
                  />
                </Form.Group>
              )
            ) : (
              <Form.Group as={Col} xs={njeLlogari ? 12 : 6} controlId="tx-kategoriaid">
                <Form.Label>
                  Kategoria <span className="text-danger">*</span>
                </Form.Label>
                <ZgjedhesiKategorive
                  ref={kategoriaRef}
                  id="tx-kategoriaid"
                  categories={categories}
                  lloji={tx.lloji}
                  value={tx.kategoriaId}
                  onChange={(kategoriaId) => setTx((prev) => ({ ...prev, kategoriaId, sugjeruar: false }))}
                  required
                />
                {tx.sugjeruar && tx.kategoriaId && (
                  <div className="fcp-modal-hint">
                    <Wand2 size={12} className="me-1" />
                    Sugjeruar nga përshkrimi, sipas zgjedhjeve tuaja të mëparshme - ndryshojeni lirisht.
                  </div>
                )}
                {kategoriteERelevante.length === 0 && (
                  <div className="fcp-modal-hint">
                    Nuk ka kategori për këtë lloj - shtoni një te faqja Kategoritë.
                  </div>
                )}
              </Form.Group>
            )}

            {!isTransfer && (
              <Col md={12} className="pt-0">
                {ndarjaEkzistuese.length > 1 && (
                  <div className="fcp-modal-hint mb-1">
                    <Split size={12} className="me-1" />
                    Pjesë e një fature të ndarë në {ndarjaEkzistuese.length} kategori - gjithsej{" "}
                    {formatMoney(ndarjaEkzistuese.reduce((s2, t) => s2 + toNumber(t.vlera), 0), monedha)}. Ndryshimi prek vetëm
                    këtë pjesë.
                  </div>
                )}
                {pjeset.length === 0 ? (
                  <button type="button" className="btn btn-link btn-sm p-0 fcp-ndarja-hap" onClick={shtoPjese}>
                    <Split size={13} className="me-1" />
                    Ndaje në disa kategori
                  </button>
                ) : (
                  <div className="fcp-ndarja">
                    <div className="fcp-ndarja-titulli">
                      <Split size={13} className="me-1" /> Pjesë të së njëjtës faturë në kategori të tjera
                    </div>
                    {pjeset.map((p) => (
                      <div className="fcp-ndarja-rresht" key={p.id}>
                        <div className="fcp-ndarja-kategoria">
                          <ZgjedhesiKategorive
                            id={`tx-pjesa-${p.id}`}
                            size="sm"
                            categories={categories}
                            lloji={tx.lloji}
                            value={p.kategoriaId}
                            onChange={(kategoriaId) => ndryshoPjesen(p.id, { kategoriaId })}
                          />
                        </div>
                        <div className="fcp-ndarja-vlera">
                          <VleraInput
                            compact
                            value={p.vlera}
                            onChange={(vlera) => ndryshoPjesen(p.id, { vlera })}
                            simboli={tx.monedhaOrigjinale ? currencySymbol(tx.monedhaOrigjinale) : simboli}
                            titulliKalkulatorit="Vlera e pjesës"
                            aria-label="Vlera e pjesës"
                          />
                        </div>
                        <button type="button" className="fcp-icon-action delete" title="Hiq pjesën" onClick={() => hiqPjesen(p.id)}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <div className="fcp-ndarja-fundi">
                      <button type="button" className="btn btn-link btn-sm p-0" onClick={shtoPjese}>
                        <Plus size={13} className="me-1" /> Shto pjesë
                      </button>
                      <span className={mbetjaEPjeseve > 0 ? "fcp-modal-hint m-0" : "fcp-modal-hint m-0 text-danger"}>
                        {tx.kategoriaId ? emriIPlote(categories, tx.kategoriaId) : "Kategoria sipër"} merr{" "}
                        <strong>
                          {formatMoney(Math.max(mbetjaEPjeseve, 0), tx.monedhaOrigjinale || monedha)}
                        </strong>
                        {mbetjaEPjeseve <= 0 && " - pjesët e kalojnë totalin"}
                      </span>
                    </div>
                  </div>
                )}
              </Col>
            )}

            <Form.Group as={Col} md={12} controlId="tx-pershkrimi">
              <Form.Label>Përshkrimi</Form.Label>
              <Form.Control
                placeholder={isTransfer ? "p.sh. Kursim mujor" : "p.sh. Blerje në supermarket"}
                value={tx.pershkrimi}
                onChange={(e) => ndryshoPershkrimin(e.target.value)}
                onPointerDown={() => (prekjaPershkrimit.current = Date.now())}
                onFocus={fokusiIPershkrimit}
              />
            </Form.Group>

            <MonedhaTjeter
              monedhaOrigjinale={tx.monedhaOrigjinale}
              kursi={tx.kursi}
              vlera={tx.vlera}
              onChange={(fusha) => setTx((prev) => ({ ...prev, ...fusha }))}
            />

            {meMakine && makinat.length > 1 && (
              <Form.Group as={Col} md={12} controlId="tx-makina">
                <Form.Label>Makina</Form.Label>
                <Zgjedhesi
                  id="tx-makina"
                  value={makinaTani.id}
                  onChange={(v) => setField("makinaId", v)}
                  opsionet={makinat.map((m) => ({ value: m.id, label: m.emri || "Makina" }))}
                  titulli="Zgjidh makinën"
                />
              </Form.Group>
            )}

            {meKarburant && (
              <Col md={12}>
                <div className="fcp-karburanti-fusha">
                  <Row className="g-2">
                    <Form.Group as={Col} xs={4} controlId="tx-litra">
                      <Form.Label>Litra</Form.Label>
                      <Form.Control
                        type="text"
                        inputMode="decimal"
                        placeholder="p.sh. 40"
                        value={tx.karburantiNga === "cmimi" ? (litratTani ?? "") : tx.karburantiLitra}
                        onChange={(e) => setTx((prev) => ({ ...prev, karburantiLitra: e.target.value, karburantiNga: "litra" }))}
                      />
                    </Form.Group>
                    <Form.Group as={Col} xs={4} controlId="tx-cmimi-litrit">
                      <Form.Label>Çmimi / L</Form.Label>
                      <Form.Control
                        type="text"
                        inputMode="decimal"
                        placeholder="p.sh. 1.45"
                        value={tx.karburantiNga === "litra" ? (cmimiTani ?? "") : tx.karburantiCmimi}
                        onChange={(e) => setTx((prev) => ({ ...prev, karburantiCmimi: e.target.value, karburantiNga: "cmimi" }))}
                      />
                    </Form.Group>
                    <Form.Group as={Col} xs={4} controlId="tx-km">
                      <Form.Label>Km nga mbushja e fundit</Form.Label>
                      <Form.Control
                        type="text"
                        inputMode="decimal"
                        placeholder="p.sh. 520"
                        value={tx.karburantiKm}
                        onChange={(e) => setField("karburantiKm", e.target.value)}
                      />
                    </Form.Group>
                  </Row>
                  <Form.Group controlId="tx-odometri" className="mt-2">
                    <Form.Label>Kilometrazha (opsionale)</Form.Label>
                    <Form.Control
                      type="text"
                      inputMode="numeric"
                      placeholder="km në sahat, p.sh. 276997"
                      value={tx.karburantiOdometri}
                      onChange={(e) => setField("karburantiOdometri", e.target.value)}
                    />
                  </Form.Group>
                  {kmTeParaprakja && shifratKarburantit?.km && shifratKarburantit.mbushja && (
                    <div className="fcp-row-sub mt-2">
                      {formatNumber(Number(shifratKarburantit.km), 1)} km i takojnë mbushjes së {formatDate(shifratKarburantit.mbushja.data)} (
                      {formatMoney(shifratKarburantit.mbushja.vlera, monedha)}
                      {shifratKarburantit.litra !== null && (
                        <> · {formatNumber(shifratKarburantit.litra, 2)} L</>
                      )}
                      ):
                    </div>
                  )}
                  {kmTeParaprakja && shifratKarburantit?.km && !shifratKarburantit.mbushja && (
                    <div className="fcp-row-sub mt-2">
                      S'ka mbushje para kësaj - kilometrat ruhen, por konsumi s'ka me çka të llogaritet.
                    </div>
                  )}
                  {shifratKarburantit?.konsumi !== null && shifratKarburantit?.konsumi !== undefined ? (
                    <div className="fcp-karburanti-rezultati">
                      <strong>{formatNumber(shifratKarburantit.konsumi, 2)} L/100 km</strong>
                      {shifratKarburantit.kostoPer100 !== null && (
                        <> · {formatMoney(shifratKarburantit.kostoPer100, kmTeParaprakja ? monedha : tx.monedhaOrigjinale || monedha)} për 100 km</>
                      )}
                    </div>
                  ) : (
                    shifratKarburantit?.kostoPer100 !== null && shifratKarburantit?.kostoPer100 !== undefined && (
                      <div className="fcp-karburanti-rezultati">
                        {formatMoney(shifratKarburantit.kostoPer100, kmTeParaprakja ? monedha : tx.monedhaOrigjinale || monedha)} për 100 km
                      </div>
                    )
                  )}
                  {kmTeParaprakja ? (
                    <Ndihme>
                      Sa herë që mbushni, kthejeni në zero numëruesin e rrugës (trip). Te mbushja e radhës shkruani
                      kilometrat që tregon: ajo është rruga që bëri mbushja e kaluar, prandaj konsumi i llogaritet asaj
                      - me litrat e saj L/100 km, me paratë €/100 km (edhe kur ishte vetëm 20 €). Mënyrën e ndërroni te faqja Makina › Cilësimet.
                    </Ndihme>
                  ) : (
                    <Ndihme>
                      Mbusheni rezervuarin plot dhe kthejeni në zero numëruesin e rrugës (trip). Herën tjetër shkruani
                      litrat (ose çmimin për litër - litrat dalin vetë nga vlera) dhe kilometrat që tregon numëruesi: aq
                      litra i ka djegur ajo rrugë. Të gjitha mbushjet dhe shpenzimet e makinës i gjeni te faqja Makina.
                    </Ndihme>
                  )}
                </div>
              </Col>
            )}

            {meServis && (
              <Col md={12}>
                <div className="fcp-karburanti-fusha">
                  {LLOJET_E_SERVISIT.map((l) => {
                    const fusha = l.id === "vogel" ? "servisiVogel" : "servisiMadh";
                    return (
                      <Form.Check
                        key={l.id}
                        type="checkbox"
                        id={`tx-servisi-${l.id}`}
                        label={`${l.emri} (${l.pershkrimi})`}
                        checked={tx[fusha]}
                        onChange={(e) => setField(fusha, e.target.checked)}
                      />
                    );
                  })}
                  <Form.Group controlId="tx-servisi-km" className="mt-2">
                    <Form.Label>Kilometrazha</Form.Label>
                    <Form.Control
                      type="text"
                      inputMode="numeric"
                      placeholder="km në sahat, p.sh. 276997"
                      value={tx.servisiKm}
                      onChange={(e) => setField("servisiKm", e.target.value)}
                    />
                  </Form.Group>
                  <Ndihme>
                    Me kilometrazhën dhe llojin e servisit, faqja Makina tregon kur është servisi i radhës.
                  </Ndihme>
                </div>
              </Col>
            )}

            {tx.lloji === "shpenzim" && (
              <Col md={12}>
                <Form.Check
                  type="checkbox"
                  id="tx-ritmi"
                  label="Shpenzim mujor"
                  checked={mujorTani}
                  onChange={(e) =>
                    setTx((prev) => ({
                      ...prev,
                      ritmi: e.target.checked ? RITMI_MUJOR : null,
                      ritmiPrekur: true,
                      ritmiAuto: null,
                    }))
                  }
                />
                {mujorTani && tx.ritmiAuto && (
                  <div className="fcp-modal-hint">
                    Shënuar vetë: «{emriIPlote(categories, tx.ritmiAuto)}» i ka shpenzimet mujore.
                  </div>
                )}
                <Ndihme>
                  Ndahet mbi ditët e mbetura të muajit, jo mbi ditën e sotme - për blerjet që mbajnë gjatë:
                  karburant, sigurim, këpucë. Paraja del njësoj nga bilanci. Të njëjtën shenjë mund ta vini edhe te
                  lista e transaksioneve, dhe te Kategoritë një kategori mund ta ketë të shënuar vetë.
                </Ndihme>
              </Col>
            )}

            {!isTransfer && borxhiILidhur && initial?.id && (
              <Col md={12}>
                <div className="fcp-modal-hint">
                  Lidhur me «{borxhiILidhur.emri}» te Borxhet - shuma dhe data përditësohen edhe atje.
                </div>
              </Col>
            )}

            {!isTransfer && !tx.borxhiId && (
              <Col md={12}>
                <Form.Check
                  type="checkbox"
                  id="tx-borxh"
                  label="Hua / borxh me dikë"
                  checked={lidhja.aktiv}
                  onChange={(e) =>
                    e.target.checked ? zgjidhVeprimin(lidhja.veprimi || VEPRIMET_E_BORXHIT[tx.lloji][0].value) : setLidhja((prev) => ({ ...prev, aktiv: false }))
                  }
                />
                {lidhja.aktiv && veprimiBorxhit && (
                  <div className="fcp-tx-borxh mt-2">
                    <div className="fcp-type-toggle mb-2" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
                      {VEPRIMET_E_BORXHIT[tx.lloji].map((v) => (
                        <button
                          key={v.value}
                          type="button"
                          className={`fcp-type-btn ${tx.lloji}${veprimiBorxhit.value === v.value ? " active" : ""}`}
                          onClick={() => zgjidhVeprimin(v.value)}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                    <Form.Control
                      id="tx-borxh-emri"
                      placeholder="Emri i personit, p.sh. Gzimi"
                      value={borxhiIZgjedhur ? borxhiIZgjedhur.emri : lidhja.emri}
                      readOnly={Boolean(borxhiIZgjedhur)}
                      onChange={(e) => setLidhja((prev) => ({ ...prev, emri: e.target.value, borxhiId: "" }))}
                    />
                    {borxhiIZgjedhur ? (
                      <div className="fcp-modal-hint">
                        Shtohet te «{borxhiIZgjedhur.emri}» te Borxhet
                        {borxhiIZgjedhur.arkivuar && veprimiBorxhit.rreshti === "shtese" ? " (del nga arkiva)" : ""}.
                        <button
                          type="button"
                          className="btn btn-link btn-sm p-0 ms-1 align-baseline"
                          onClick={() => setLidhja((prev) => ({ ...prev, borxhiId: "" }))}
                        >
                          Jo, person tjetër
                        </button>
                      </div>
                    ) : sugjerimetEBorxhit.length > 0 ? (
                      <>
                        <div className="fcp-modal-hint">A është i njëjti person?</div>
                        <div className="d-flex align-items-center flex-wrap gap-2 mt-1">
                          {sugjerimetEBorxhit.map((d) => (
                            <button key={d.id} type="button" className="fcp-shuma-shpejte" onClick={() => zgjidhBorxhin(d)}>
                              {d.emri}
                              {d.arkivuar ? " (arkivë)" : ""} · {veprimiBorxhit.drejtimi === "kerkese" ? "për t'u marrë" : "mbeten"}{" "}
                              {money(d.mbetur)}
                            </button>
                          ))}
                        </div>
                        {veprimiBorxhit.llojiIRi && (
                          <div className="fcp-modal-hint">Ose lëreni ashtu dhe krijohet si person i ri.</div>
                        )}
                      </>
                    ) : (
                      lidhja.emri.trim() && (
                        <div className="fcp-modal-hint">
                          {veprimiBorxhit.llojiIRi
                            ? `«${lidhja.emri.trim()}» krijohet vetë te Borxhet.`
                            : "Te Borxhet nuk ka askënd me këtë emër - kontrolloni emrin."}
                        </div>
                      )
                    )}
                  </div>
                )}
              </Col>
            )}

            <Col md={12}>
              <Form.Label>Etiketat</Form.Label>
              <EtiketaFusha
                etiketat={tx.etiketat}
                sugjerime={etiketatEPerdorura}
                onChange={(etiketat) => setField("etiketat", etiketat)}
              />
              {udhetimiIVene && (
                <div className="fcp-modal-hint fcp-udh-hint">
                  <Plane size={12} className="me-1" style={{ color: udhetimiIVene.ngjyra }} />
                  Udhëtimi «{udhetimiIVene.emri}»: etiketa
                  {udhetimiIVene.monedha && tx.monedhaOrigjinale === udhetimiIVene.monedha ? ` dhe monedha (${udhetimiIVene.monedha})` : ""} u vunë vetë.
                  {!udhetimiFiksuar && (
                    <button type="button" className="btn btn-link btn-sm p-0 ms-1 align-baseline" onClick={hiqUdhetimin}>
                      Nuk i përket
                    </button>
                  )}
                </div>
              )}
            </Col>

            {tx.lloji !== "hyrje" && qellimetAktive.length > 0 && (
              <Form.Group as={Col} md={12} controlId="tx-qellimiid">
                <Form.Label>Qëllimi i Kursimit (opsional)</Form.Label>
                <Zgjedhesi
                  id="tx-qellimiid"
                  value={tx.qellimiId}
                  onChange={(v) => setField("qellimiId", v)}
                  opsionet={qellimetAktive.map((g) => ({ value: g.id, label: g.emri }))}
                  emptyLabel="Pa qëllim"
                  placeholder="Pa qëllim"
                  titulli="Qëllimi i kursimit"
                  disabled={Boolean(qellimiFiksuar)}
                />
                <Ndihme>Kur zgjidhet, vlera e këtij transaksioni llogaritet si kontribut në ecurinë e qëllimit.</Ndihme>
              </Form.Group>
            )}

            <Form.Group as={Col} md={12} controlId="tx-shenim">
              <Form.Label>Shënim</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={tx.shenim}
                onChange={(e) => setField("shenim", e.target.value)}
              />
            </Form.Group>

            <Col md={12}>
              <Form.Label>Vendndodhja</Form.Label>
              <VendndodhjaFusha
                // Remounted per opened form, so «Merre vetë» reads the position once per new
                // transaction rather than once per session.
                key={`${show}-${initial?.id || "i-ri"}`}
                value={tx.vendndodhja}
                onChange={(v) => setField("vendndodhja", v)}
                transactions={transactions}
                ekskludoId={tx.id}
                automatike={Boolean(profile.vendndodhjaAutomatike) && !initial?.id && initial?.vendndodhjaAutomatike !== false && show}
              />
            </Col>

            <Col md={12}>
              <Form.Label>Faturat (foto)</Form.Label>
              <FaturaFusha faturat={faturaLista} onChange={setFaturaLista} />
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Anulo
          </Button>
          <Button type="submit" className="btn-primary">
            {pjeset.length > 0 && !isTransfer
              ? `Ruaj ${pjeset.length + 1} Pjesët`
              : initial?.id
                ? "Ruaj Ndryshimet"
                : "Ruaj Transaksionin"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ShtoTransaksionin;
