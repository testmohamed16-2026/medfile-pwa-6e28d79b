// Risk / health calculators. Every formula is a published one; sources are listed in SOURCES.
(function (root) {
  const r1 = (x) => Math.round(x * 10) / 10;
  const Calc = {};
  Calc.bmi = function (kg, cm) {
    if (!(kg > 0 && cm > 0)) return null;
    const v = kg / Math.pow(cm / 100, 2);
    let k = v < 18.5 ? 'under' : v < 25 ? 'normal' : v < 30 ? 'over' : 'obese';
    return { value: r1(v), key: k, level: k === 'normal' ? 'ok' : k === 'under' ? 'warn' : k === 'over' ? 'warn' : 'red' };
  };
  Calc.map = function (sys, dia) {
    if (!(sys > 0 && dia > 0)) return null;
    return { value: Math.round((sys + 2 * dia) / 3) };
  };
  // ACC/AHA 2017 adult blood pressure categories
  Calc.bpCat = function (sys, dia) {
    if (!(sys > 0 && dia > 0)) return null;
    let k;
    if (sys > 180 || dia > 120) k = 'crisis';
    else if (sys >= 140 || dia >= 90) k = 'st2';
    else if (sys >= 130 || dia >= 80) k = 'st1';
    else if (sys >= 120) k = 'elev';
    else k = 'normal';
    return { key: k, level: k === 'normal' ? 'ok' : k === 'elev' || k === 'st1' ? 'warn' : 'red' };
  };
  // CKD-EPI 2021 creatinine equation (race-free). scr in mg/dL.
  Calc.egfr = function (scr, age, female) {
    if (!(scr > 0 && age > 0)) return null;
    const k = female ? 0.7 : 0.9, a = female ? -0.241 : -0.302;
    const v = 142 * Math.pow(Math.min(scr / k, 1), a) * Math.pow(Math.max(scr / k, 1), -1.2) * Math.pow(0.9938, age) * (female ? 1.012 : 1);
    const g = v >= 90 ? 'G1' : v >= 60 ? 'G2' : v >= 45 ? 'G3a' : v >= 30 ? 'G3b' : v >= 15 ? 'G4' : 'G5';
    return { value: Math.round(v), stage: g, level: g === 'G1' ? 'ok' : g === 'G2' ? 'ok' : g === 'G3a' ? 'warn' : 'red' };
  };
  // Friedewald, mg/dL, valid when TG < 400
  Calc.ldl = function (tc, hdl, tg) {
    if (!(tc > 0 && hdl > 0 && tg >= 0)) return null;
    if (tg >= 400) return { invalid: true };
    const v = tc - hdl - tg / 5;
    return { value: Math.round(v), level: v < 100 ? 'ok' : v < 160 ? 'warn' : 'red' };
  };
  // HOMA-IR: fasting glucose mg/dL x fasting insulin uIU/mL / 405
  Calc.homa = function (glu, ins) {
    if (!(glu > 0 && ins > 0)) return null;
    const v = (glu * ins) / 405;
    return { value: Math.round(v * 100) / 100, level: v < 2 ? 'ok' : v < 2.9 ? 'warn' : 'red' };
  };
  // ADAG: estimated average glucose from HbA1c
  Calc.eag = function (a1c) {
    if (!(a1c > 0)) return null;
    const v = 28.7 * a1c - 46.7;
    const l = a1c < 5.7 ? 'ok' : a1c < 6.5 ? 'warn' : 'red';
    return { value: Math.round(v), level: l, key: a1c < 5.7 ? 'normal' : a1c < 6.5 ? 'pre' : 'dm' };
  };
  // CHA2DS2-VASc
  Calc.chads = function (o) {
    let s = 0;
    if (o.chf) s += 1; if (o.htn) s += 1; if (o.dm) s += 1; if (o.stroke) s += 2; if (o.vasc) s += 1; if (o.female) s += 1;
    if (o.age >= 75) s += 2; else if (o.age >= 65) s += 1;
    return { value: s, level: s === 0 ? 'ok' : s === 1 ? 'warn' : 'red' };
  };
  // Bazett
  Calc.qtc = function (qt, hr) {
    if (!(qt > 0 && hr > 0)) return null;
    const rr = 60 / hr;
    const v = qt / Math.sqrt(rr);
    return { value: Math.round(v), level: v < 450 ? 'ok' : v < 500 ? 'warn' : 'red' };
  };
  Calc.SOURCES = {
    bmi: 'WHO. Body mass index classification (BMI = kg / m²).',
    bp: '2017 ACC/AHA High Blood Pressure Guideline (Whelton et al., Hypertension 2018). MAP = (SBP + 2 × DBP) / 3.',
    egfr: 'CKD-EPI 2021 creatinine equation (Inker et al., N Engl J Med 2021). Stages: KDIGO.',
    ldl: 'Friedewald equation (Friedewald et al., Clin Chem 1972). Not valid when triglycerides are 400 mg/dL or more.',
    homa: 'HOMA-IR (Matthews et al., Diabetologia 1985). Cut-offs differ between labs.',
    eag: 'ADAG study (Nathan et al., Diabetes Care 2008): eAG = 28.7 × HbA1c − 46.7. Categories: ADA.',
    chads: 'CHA2DS2-VASc score (Lip et al., Chest 2010).',
    qtc: 'Bazett formula (1920): QTc = QT / √RR, RR = 60 / heart rate.'
  };
  if (typeof module !== 'undefined') module.exports = Calc; else root.Calc = Calc;
})(this);
