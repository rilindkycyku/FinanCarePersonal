/**
 * Tests for the photo half of sync: which pictures go up, which come down, and which leave the
 * bucket.
 *
 * Nothing in fotoCloud.js remembers what it has already moved - every pass compares the metadata,
 * the pictures on this device and the bucket's listing afresh - so these are the cases where that
 * comparison could do damage: uploading a stale picture over a re-encoded one, downloading the old
 * copy over the new, or deleting from the bucket a photo whose record simply has not arrived yet.
 */

import { describe, expect, it } from "vitest";
import { FOTO_PER_HERE, fotoNeCloud, planiFotove } from "./fotoCloud";

/** An invoice record as this device keeps it. */
const fatura = (id, madhesia, extra = {}) => ({ id, transaksioniId: `tx_${id}`, madhesia, ...extra });
const cloud = (...hyrjet) => new Map(hyrjet);

describe("planiFotove", () => {
  it("uploads a picture this device holds and the bucket does not", () => {
    const plani = planiFotove({ faturat: [fatura("f1", 120)], meSkedar: new Set(["f1"]) });
    expect(plani.ngarko).toEqual(["f1"]);
    expect(plani.shkarko).toEqual([]);
  });

  it("leaves alone a picture the bucket already has at the same size", () => {
    const plani = planiFotove({ faturat: [fatura("f1", 120)], meSkedar: new Set(["f1"]), cloud: cloud(["f1", 120]) });
    expect(plani).toMatchObject({ ngarko: [], shkarko: [], fshi: [], mbeten: 0 });
  });

  it("uploads again a picture re-encoded here since its last upload", () => {
    // `ringjeshFaturat` wrote a smaller picture and a record with its new size; the bucket still
    // holds the old one.
    const plani = planiFotove({ faturat: [fatura("f1", 90)], meSkedar: new Set(["f1"]), cloud: cloud(["f1", 120]) });
    expect(plani.ngarko).toEqual(["f1"]);
  });

  it("downloads a picture this device has a record for but no picture", () => {
    const plani = planiFotove({ faturat: [fatura("f1", 120, { mungonSkedari: true })], cloud: cloud(["f1", 120]) });
    expect(plani.shkarko).toEqual(["f1"]);
    expect(plani.ngarko).toEqual([]);
  });

  it("downloads whatever the bucket has when there is no picture here at all", () => {
    // Better the old copy than an empty square - the next pass replaces it once the new one is up.
    const plani = planiFotove({ faturat: [fatura("f1", 90, { mungonSkedari: true })], cloud: cloud(["f1", 120]) });
    expect(plani.shkarko).toEqual(["f1"]);
  });

  it("waits, rather than downloading the old copy over a stale picture", () => {
    // The record says 90 (re-encoded on the other device), this device still has the 120 picture,
    // and the bucket still has 120 too: the other device has not uploaded yet.
    const plani = planiFotove({
      faturat: [fatura("f1", 90, { mungonSkedari: true })],
      meSkedar: new Set(["f1"]),
      cloud: cloud(["f1", 120]),
    });
    expect(plani).toMatchObject({ ngarko: [], shkarko: [] });
  });

  it("never uploads a picture this device knows to be stale", () => {
    const plani = planiFotove({
      faturat: [fatura("f1", 90, { mungonSkedari: true })],
      meSkedar: new Set(["f1"]),
    });
    expect(plani.ngarko).toEqual([]);
  });

  it("takes the new copy once the bucket has the size the record promises", () => {
    const plani = planiFotove({
      faturat: [fatura("f1", 90, { mungonSkedari: true })],
      meSkedar: new Set(["f1"]),
      cloud: cloud(["f1", 90]),
    });
    expect(plani.shkarko).toEqual(["f1"]);
  });

  it("deletes from the bucket only what this device deleted", () => {
    const plani = planiFotove({
      faturat: [fatura("f1", 120)],
      meSkedar: new Set(["f1"]),
      cloud: cloud(["f1", 120], ["f2", 80], ["f3", 70]),
      varret: new Set(["f2"]),
    });
    // f3 has no record here and no tombstone: most likely its record has not come down yet.
    expect(plani.fshi).toEqual(["f2"]);
  });

  it("does not delete a picture whose invoice exists again here", () => {
    const plani = planiFotove({
      faturat: [fatura("f1", 120)],
      meSkedar: new Set(["f1"]),
      cloud: cloud(["f1", 120]),
      varret: new Set(["f1"]),
    });
    expect(plani.fshi).toEqual([]);
  });

  it("moves at most the limit in one pass and says how many are left", () => {
    const faturat = Array.from({ length: 5 }, (_, i) => fatura(`u${i}`, 100));
    const tjerat = Array.from({ length: 4 }, (_, i) => fatura(`d${i}`, 100, { mungonSkedari: true }));
    const plani = planiFotove(
      {
        faturat: [...faturat, ...tjerat],
        meSkedar: new Set(faturat.map((f) => f.id)),
        cloud: new Map(tjerat.map((f) => [f.id, 100])),
      },
      6
    );
    expect(plani.ngarko).toHaveLength(5);
    expect(plani.shkarko).toHaveLength(1);
    expect(plani.mbeten).toBe(3);
  });

  it("has a sensible default limit", () => {
    expect(FOTO_PER_HERE).toBeGreaterThan(0);
    expect(planiFotove().mbeten).toBe(0);
  });
});

describe("fotoNeCloud", () => {
  it("reads the setting from the local profile", () => {
    expect(fotoNeCloud({ fotoNeCloud: true })).toBe(true);
    expect(fotoNeCloud({})).toBe(false);
    expect(fotoNeCloud(null)).toBe(false);
  });

  it("takes the profile coming down in the same batch", () => {
    // Switched on on the phone; the laptop learns it in the same pull as the first photo records.
    const rreshtat = [{ store: "profile", id: "main", fshire: false, data: { fotoNeCloud: true } }];
    expect(fotoNeCloud({ fotoNeCloud: false }, rreshtat)).toBe(true);
    expect(fotoNeCloud({ fotoNeCloud: true }, [{ ...rreshtat[0], data: {} }])).toBe(false);
  });

  it("keeps an unsent local change over the batch", () => {
    const rreshtat = [{ store: "profile", id: "main", fshire: false, data: { fotoNeCloud: false } }];
    expect(fotoNeCloud({ fotoNeCloud: true, sinkPezull: true }, rreshtat)).toBe(true);
  });
});
