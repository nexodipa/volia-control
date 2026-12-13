import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ATLAS_REGIONS } from "../lib/osteo-regions.ts";
import {
  SIMULATOR_GUIDE_STEPS,
  SURGICAL_TOOLS,
  SURGERY_PROCEDURES,
  procedureForRegion,
  validateSurgeryProcedures,
} from "../lib/osteo-surgery-sim.ts";

describe("osteo-surgery-sim", () => {
  it("define las 8 herramientas quirúrgicas con texto clínico completo", () => {
    const keys = Object.keys(SURGICAL_TOOLS);
    assert.equal(keys.length, 8);
    for (const k of keys) {
      const tool = SURGICAL_TOOLS[k];
      assert.ok(tool.name.length > 5, `Falta nombre en ${k}`);
      assert.ok(tool.shortName.length > 1, `Falta nombre corto en ${k}`);
      assert.ok(tool.role.length > 10, `Falta rol en ${k}`);
      assert.ok(tool.howToUse.length > 10, `Falta howToUse en ${k}`);
      assert.ok(tool.biomechanicalEffect.length > 10, `Falta biomechanicalEffect en ${k}`);
      assert.ok(tool.commonMistake.length > 10, `Falta commonMistake en ${k}`);
      assert.ok(tool.tip.length > 10, `Falta consejo en ${k}`);
    }
  });

  it("define los 4 pasos de la guía interactiva del simulador", () => {
    assert.equal(SIMULATOR_GUIDE_STEPS.length, 4);
    SIMULATOR_GUIDE_STEPS.forEach((step, idx) => {
      assert.equal(step.number, idx + 1);
      assert.ok(step.title.length > 5);
      assert.ok(step.detail.length > 20);
    });
  });

  it("cubre las 8 regiones anatómicas con 6 pasos válidos cada una", () => {
    assert.equal(SURGERY_PROCEDURES.length, ATLAS_REGIONS.length);
    const errors = validateSurgeryProcedures(SURGERY_PROCEDURES, ATLAS_REGIONS);
    assert.deepEqual(errors, []);
  });

  it("resuelve procedureForRegion y rechaza regiones desconocidas", () => {
    for (const reg of ATLAS_REGIONS) {
      const proc = procedureForRegion(reg.sceneId);
      assert.equal(proc.regionId, reg.sceneId);
      assert.equal(proc.steps.length, 6);
    }
    assert.throws(() => procedureForRegion("unknown"));
  });

  it("todos los códigos HECAM referenciados existen en hecam-2026.json", () => {
    const raw = fs.readFileSync(
      path.join(import.meta.dirname, "..", "public", "data", "hecam-2026.json"),
      "utf8",
    );
    const data = JSON.parse(raw);
    const codes = new Set(data.items.map((item) => item.c));
    for (const proc of SURGERY_PROCEDURES) {
      for (const step of proc.steps) {
        if (step.hecamCode) {
          assert.ok(codes.has(step.hecamCode), `Código HECAM ${step.hecamCode} no encontrado (${proc.regionId})`);
        }
      }
    }
  });
});
