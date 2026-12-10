import { AppMode, MenFormData, WorkLevel } from '../types';
import { CheckboxField, DataListField, InputField, MultiSelectField, SelectField } from './InputField';

const PAIN_POINT_OPTIONS = ['ENHANCE', 'PERF-ANX'];
const EXECUTION_OPTIONS = ['ANIM-NARR', 'CALLOUT'];

interface MenFormProps {
  mode: AppMode;
  level: WorkLevel;
  data: MenFormData;
  update: <K extends keyof MenFormData>(field: K, value: MenFormData[K]) => void;
  options: {
    accounts: string[];
    trials: string[];
    tests: string[];
    ratios: string[];
    products: string[];
    variants: string[];
    hooks: string[];
    visuals: string[];
    sounds: string[];
    ages: string[];
    ethnicities: string[];
  };
}

export function MenForm({ mode, level, data, update, options }: MenFormProps) {
  const video = mode === 'video';
  const ad = level === 'ad-level';
  const field = (key: Exclude<keyof MenFormData, 'ncon'>, label: string, placeholder?: string) => (
    <InputField label={label} value={data[key] ?? ''} onChange={value => update(key, value)} placeholder={placeholder} />
  );
  const select = (key: Exclude<keyof MenFormData, 'ncon'>, label: string, choices: string[]) => (
    <SelectField label={label} value={data[key] ?? ''} onChange={value => update(key, value)} options={choices} />
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h2 className="text-xl font-bold">Men Pod · {video ? 'Video' : 'Static'}</h2>
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-900/20 p-6 rounded-2xl border border-zinc-800">
        <h3 className="sm:col-span-2 text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-widest">Campaign &amp; Concept</h3>
        {select('account', 'Ad Account', options.accounts)}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-zinc-400 tracking-wide uppercase">Campaign</span>
          <span className="bg-zinc-900 rounded-md border border-zinc-800 px-3 py-2.5 text-sm">{data.productGeo}</span>
        </div>
        {select('trial', 'Trial Type', options.trials)}
        {field('conceptId', 'Test #', video ? '1.001' : '1.006')}
        {field('assetId', ad && !video ? 'Ad Set Concept Code' : 'Concept Code', video ? 'vid001.01' : 'statS009')}
        {ad && !video && field('adAssetId', 'Ad Concept Code (optional)', 'statS001')}
        {select('painPoint', 'Pain Point', PAIN_POINT_OPTIONS)}
        {select('execution', 'Execution', EXECUTION_OPTIONS)}
        {field('shortConceptDesc', 'Concept Desc', 'short-description')}
        {video && ad && field('seq', 'SEQ Code', 'SEQ1')}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-900/20 p-6 rounded-2xl border border-zinc-800">
        <h3 className="sm:col-span-2 text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-widest">{ad ? 'Ad Details' : 'Ad Set Details'}</h3>
        {!ad && video && (
          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {field('seq', 'SEQ Code', 'SEQ1')}
            {field('title', 'Title Code', 'T1')}
            {field('adSetIntro', 'Intro Code', 'V1')}
          </div>
        )}
        {!ad && <DataListField label="Test Variable" value={data.testVariable} onChange={value => update('testVariable', value)} options={options.tests} placeholder={video ? 'test-intro' : 'test-intro-title'} />}
        {ad && <>
          {!video && field('title', 'Title Code', 'T1')}
          {field('intro', 'Intro Code', 'V1')}
          {video && <>
            {field('seqDesc', 'Sequence Desc', 'sequence-description')}
            <MultiSelectField label="Hook Theme" value={data.hookTheme} onChange={value => update('hookTheme', value)} options={options.hooks} />
          </>}
          {field('hookDesc', 'Hook Desc', 'hook-description')}
          {video && <>
            {field('visualIdentifier', 'Visual Code', 'V1')}
            <MultiSelectField label="Visual Theme" value={data.visualTheme} onChange={value => update('visualTheme', value)} options={options.visuals} />
          </>}
          {field('visualObject', 'Visual Desc', 'visual-description')}
          {video && <>
            {select('sound', 'Sound', options.sounds)}
            {select('age', 'Age', options.ages)}
            {select('ethnicity', 'Ethnicity', options.ethnicities)}
          </>}
        </>}
        {video && <CheckboxField label="Include NCON" checked={data.ncon} onChange={value => update('ncon', value)} />}
        {select('ratio', 'Ratio', options.ratios)}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-zinc-900/20 p-6 rounded-2xl border border-zinc-800">
        <h3 className="sm:col-span-2 text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-widest">Tracking Base</h3>
        {select('productCode', 'Prod Code', options.products)}
        {field('projectCode', 'Base Project Code', video ? '001.01-0011' : 'S009.24-002')}
        {ad && <>
          {field('adProjectCode', 'Ad Base Project Code (optional)', 'Uses Base Project Code if blank')}
          {select('variant', 'Variant', options.variants)}
          {field('adTextCode', 'Ad Text', 'hxpx')}
          {!video && field('landingPage', 'Landing Page', 'lp1')}
        </>}
      </section>
    </div>
  );
}
