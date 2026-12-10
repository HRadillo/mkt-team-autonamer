import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../utils.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const { generateMenOutputs, parseSavedNames } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputText).toString('base64')
);

const common = { account: 'BM1', productGeo: 'ASC-US', trial: 'BUY', productCode: 'ASC' };
const video = {
  ...common, conceptId: '1.001', assetId: 'vid001.01', painPoint: 'PERF-ANX',
  execution: 'ANIM-NARR', shortConceptDesc: 'concept-example', seq: 'SEQ1',
  testVariable: 'test-intro', ncon: true, ratio: '9x16', projectCode: '001.01-0011.',
  adProjectCode: '001.01-001', seqDesc: 'sequence-description', hookTheme: 'FUN',
  visualIdentifier: 'V1', sound: 'VO', age: 'MID', ethnicity: 'LTONE', adTextCode: 'hxpx',
};
const still = {
  ...common, conceptId: '1.006', assetId: 'statS009', adAssetId: 'statS001',
  adProjectCode: '', painPoint: 'ENHANCE', execution: 'CALLOUT', shortConceptDesc: '5-in-1',
  testVariable: 'test-intro-title', ratio: '4x5', projectCode: 'S009.24-002',
  adTextCode: 'hxpx', landingPage: 'lp1',
};

test('Men Pod Video Ad Set matches the provided example', () => {
  assert.equal(generateMenOutputs(video, 'video').adSet,
    'BM1_ASC-US_BUY_1.001_vid001.01_PERF-ANX_ANIM-NARR_concept-example_SEQ1_test-intro_NCON_9x16_ASC_001.01-0011.');
});

for (const [intro, hookDesc, visualTheme, visualObject, variant, expected] of [
  ['V3', 'hook-one', 'AI-BEF', 'visual-one', 'c', 'BM1_ASC-US_BUY_1.001_vid001.01_PERF-ANX_ANIM-NARR_concept-example_SEQ1_V3_S-sequence-description_T-FUN-hook-one_V1-AI-BEF-visual-one_A-VO_NCON_MID_LTONE_9x16_ASC_001.01-001c_hxpx'],
  ['V1', 'hook-two', 'AI-BEF', 'visual-two', 'a', 'BM1_ASC-US_BUY_1.001_vid001.01_PERF-ANX_ANIM-NARR_concept-example_SEQ1_V1_S-sequence-description_T-FUN-hook-two_V1-AI-BEF-visual-two_A-VO_NCON_MID_LTONE_9x16_ASC_001.01-001a_hxpx'],
  ['V2', 'hook-three', 'AI-AFT', 'visual-two', 'b', 'BM1_ASC-US_BUY_1.001_vid001.01_PERF-ANX_ANIM-NARR_concept-example_SEQ1_V2_S-sequence-description_T-FUN-hook-three_V1-AI-AFT-visual-two_A-VO_NCON_MID_LTONE_9x16_ASC_001.01-001b_hxpx'],
]) {
  test(`Men Pod Video Ad matches variant ${variant}`, () => {
    assert.equal(generateMenOutputs({ ...video, intro, hookDesc, visualTheme, visualObject, variant }, 'video').adLevel, expected);
  });
}

test('Men Pod Static Ad Set matches the provided example', () => {
  assert.equal(generateMenOutputs(still, 'static').adSet,
    'BM1_ASC-US_BUY_1.006_statS009_ENHANCE_CALLOUT_5-in-1_test-intro-title_4x5_ASC_S009.24-002');
});

test('Men Pod Video Ad Set includes fixed codes independently of the Ad intro', () => {
  const data = { ...video, seq: '', title: 'T1', adSetIntro: 'V1', intro: 'V3', testVariable: 'test-seq' };
  const { adSet, adLevel } = generateMenOutputs(data, 'video');
  assert.match(adSet, /_T1_V1_test-seq_/);
  assert.match(adLevel, /_V3_S-/);
  assert.equal(generateMenOutputs({ ...data, intro: 'V4' }, 'video').adSet, adSet);
  assert.match(generateMenOutputs({ ...video, title: 'T1', adSetIntro: 'V1' }, 'video').adSet, /_SEQ1_T1_V1_test-intro_/);
});

for (const [title, intro, hookDesc, visualObject, variant, expected] of [
  ['T1', 'V4', '3in1', 'pack-shot', 'd', 'BM1_ASC-US_BUY_1.006_statS001_ENHANCE_CALLOUT_5-in-1_T1_V4_T-3in1_V-pack-shot_4x5_ASC_S009.24-002d_hxpx_lp1'],
  ['T2', 'V3', '5in1', 'pack-shot', 'c', 'BM1_ASC-US_BUY_1.006_statS001_ENHANCE_CALLOUT_5-in-1_T2_V3_T-5in1_V-pack-shot_4x5_ASC_S009.24-002c_hxpx_lp1'],
  ['T1', 'V1', '5in1', 'closeup-shot', 'a', 'BM1_ASC-US_BUY_1.006_statS001_ENHANCE_CALLOUT_5-in-1_T1_V1_T-5in1_V-closeup-shot_4x5_ASC_S009.24-002a_hxpx_lp1'],
  ['T2', 'V2', '3in1', 'closeup-shot', 'b', 'BM1_ASC-US_BUY_1.006_statS001_ENHANCE_CALLOUT_5-in-1_T2_V2_T-3in1_V-closeup-shot_4x5_ASC_S009.24-002b_hxpx_lp1'],
]) {
  test(`Men Pod Static Ad matches variant ${variant}`, () => {
    assert.equal(generateMenOutputs({ ...still, title, intro, hookDesc, visualObject, variant }, 'static').adLevel, expected);
  });
}

test('Static Ad reuses the Ad Set Concept Code when the override is blank', () => {
  assert.match(generateMenOutputs({ ...still, adAssetId: '' }, 'static').adLevel, /_statS009_/);
});

test('Saved names handle malformed storage and retain valid legacy and Men entries', () => {
  const legacy = { id: 'older', mode: 'video', level: 'ad-set', value: 'legacy', createdAt: 1 };
  const men = { id: 'newer', pod: 'men', mode: 'static', level: 'ad-level', value: 'men', createdAt: 2 };
  for (const raw of [null, '{', 'null', '{"id":"broken"}']) assert.deepEqual(parseSavedNames(raw), []);
  assert.deepEqual(parseSavedNames(JSON.stringify([null, legacy, {}, men])), [legacy, men]);
});
