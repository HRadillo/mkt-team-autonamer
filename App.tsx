
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { 
  Clapperboard, Image, Megaphone, BookOpen, X, Sparkles, 
  FolderOpen, FileText, Layers, ChevronRight, Info, Save, Trash2, Copy
} from 'lucide-react';
import { FormData, AppMode, WorkLevel, MenFormData, Pod, SavedName } from './types';
import { generateVideoOutputs, generateStaticOutputs, generateMenOutputs, parseSavedNames } from './utils';
import { LexiconItem, INTRO_THEME, HOOK_THEME, AUDIO, VIDEO_CONCEPT_THEME, STATIC_CONCEPT_THEME, CONCEPT_CLUSTER, CONCEPT_THEME_GUIDES } from './lexiconData';
import { InputField, CheckboxField, SelectField, MultiSelectField, DataListField } from './components/InputField';
import { CopyRow } from './components/CopyRow';
import { MenForm } from './components/MenForm';

// --- CONSTANTS ---

const ACCOUNT_OPTIONS = ['BM1', 'BM2', 'H1', 'H2', 'BMX'];
const PRODUCT_GEO_OPTIONS = [
  'ACF-US', 'ACN-US', 'ASC-US', 'ASU-US', 'BPG-US', 'CNC-US', 'CSU-US', 'ECZ-US',
  'FOU-US', 'GLU-US', 'HSU-US', 'HYP-US', 'KPL-US', 'NAD-US', 'NEC-US', 'SER-US', 'TWL-US',
];
const TRIAL_OPTIONS = ['TRIAL', 'BUY', 'TBYB'];

const FOCUS_OPTIONS = [
  'ADLT', 'COMP', 'CONG', 'CONV', 'CVRG', 'CYST', 'DGST', 'EFCY', 'EMTN', 'FRML', 'HAIR', 'HRMN', 
  'INFL', 'MATR', 'MLSM', 'OFFR', 'PERS', 'PGMT', 'PIH', 'PRNT', 'PRVTN', 'RTN', 'SAG', 'SHD', 
  'SKIN', 'SKNC', 'SUND', 'TRANSF', 'TXTR', 'UNCMPL', 'USG', 'WRNKL',
  'BODY', 'COGN', 'DTX', 'ENRG', 'HLAG', 'INJ', 'RECOV'
].sort();

// --- CONTEXT-AWARE OPTIONS ---

// Theme
const VIDEO_THEME_OPTIONS = ['BRAND', 'CEL', 'PERF', 'TSTMN', 'VIRAL'];
const STATIC_THEME_OPTIONS = ['BRAND', 'CEL', 'PERF', 'TSTMN'];

// Age
const VIDEO_AGE_OPTIONS = ['TEEN', 'CORE', 'MID', 'MAT'];
const STATIC_AGE_OPTIONS = ['AG-CORE', 'AG-MID', 'AG-MAT', 'AG-MIX'];

// Graphic
const VIDEO_GRAPHIC_OPTIONS = ['GRX1', 'GRX2', 'GRX3', 'GRX4', 'GRX5', 'GRX6'];
const STATIC_GRAPHIC_OPTIONS = ['GRX1', 'GRX2', 'GRX3', 'GRX4', 'GRX5', 'GRX6'];

// Ratio
const RATIO_OPTIONS = ['9x16', '1x1', '4x5'];
const STATIC_RATIO_PREFIX = ['PAC'];

// Visuals
const HOOK_THEME_OPTIONS = ['POS', 'NEG', 'STAT', 'COMP', 'RSN', 'FUN', 'QST', 'EMO', 'PROMO', 'PB', 'INGR', 'RVW', 'OFFR', 'EMJ', 'EDUC', 'SOL', 'TRANSF', 'SZN'];
const VISUAL_THEME_OPTIONS_BASE = ['AI', 'UGC', 'PH', 'AUTH', 'APPLY', 'STUD', 'TXT', 'SPLT', 'BEF', 'BA', 'AFT', 'BROLL', 'LAB', 'TS', 'UI', 'CHT', 'MEME', 'UVT', 'INT', 'POD', 'SMD', 'TXTR', 'GS'];
const VISUAL_THEME_OPTIONS_STATIC = [...VISUAL_THEME_OPTIONS_BASE, 'PRE'].sort();

const SOUND_OPTIONS = ['SPE', 'VO', 'TRND', 'ASMR', 'FX'];
const ETHNICITY_OPTIONS = ['LTONE', 'DTONE', 'TTONE'];
const PRODUCT_CODE_OPTIONS = [
  'ACF', 'ACN', 'ASC', 'ASU', 'BPG', 'BPK', 'CNC', 'CSU', 'ECZ', 'FOU',
  'GLU', 'HSU', 'HYP', 'KPL', 'NAD', 'NEC', 'SER', 'TIT', 'TWL',
];

// Test Variables (Ad Set Level)
const TEST_VAR_OPTIONS = [
  'test-intro', 'test-vers', 'test-seq', 'test-adtext', 'test-title', 
  'test-intro-title', 'test-car', 'test-grx', 'test-title-seq', 'test-page'
];

const VARIANT_OPTIONS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];

const INITIAL_VIDEO_STATE: FormData = {
  account: 'BM1',
  productGeo: 'ACF-US',
  trial: 'TBYB',
  conceptId: '',
  assetId: '',
  focus: '',
  theme: '',
  shortConceptDesc: '',
  testVariable: '', // Ad Set Level
  testDesc: '',
  age: '',
  ethnicity: '',
  ratio: '9x16',
  graphic: '',
  sound: '',
  productCode: 'ACF',
  projectCode: '',
  ncon: false,
  variant: '',
  adTextCode: '',
  landingPage: '',
  seq: '',
  title: '',
  intro: '',
  seqDesc: '',
  hookTheme: '',
  hookDesc: '',
  visualTheme: '',
  visualObject: '',
  carouselCode: '',
  carouselDesc: '',
  visualIdentifier: '',
  titleDesc: '',
};

const INITIAL_STATIC_STATE: FormData = {
  ...INITIAL_VIDEO_STATE,
  ratio: 'PAC',
  // Static ads do not use sound in naming formulas.
  sound: '',
};

const INITIAL_MEN_VIDEO: MenFormData = {
  ...INITIAL_VIDEO_STATE,
  adSetIntro: '',
  productGeo: 'ASC-US',
  productCode: 'ASC',
  trial: 'BUY',
  visualIdentifier: 'V1',
  painPoint: '',
  execution: '',
  adAssetId: '',
  adProjectCode: '',
};

const INITIAL_MEN_DATA: Record<AppMode, MenFormData> = {
  video: INITIAL_MEN_VIDEO,
  static: { ...INITIAL_MEN_VIDEO, ratio: '4x5' },
};

const PODS = [
  { id: 'skin-health', label: 'Skin and Health Pod' },
  { id: 'men', label: 'Men Pod' },
] as const;
const SAVED_NAMES_KEY = 'mkt_autonamer_saved_v1';

function App() {
  const [pod, setPod] = useState<Pod>('skin-health');
  useLayoutEffect(() => {
    // Dropdowns render in a portal under document.body.
    document.documentElement.dataset.pod = pod;
  }, [pod]);
  const isMen = pod === 'men';
  const [skinMode, setSkinMode] = useState<AppMode>('video');
  const [skinLevel, setSkinLevel] = useState<WorkLevel>('ad-set');
  const [menMode, setMenMode] = useState<AppMode>('video');
  const [menLevel, setMenLevel] = useState<WorkLevel>('ad-set');
  const mode = isMen ? menMode : skinMode;
  const workLevel = isMen ? menLevel : skinLevel;
  const setMode = isMen ? setMenMode : setSkinMode;
  const setWorkLevel = isMen ? setMenLevel : setSkinLevel;
  // Keep VIDEO and STATIC data isolated (no auto-transfer between modes).
  const [videoData, setVideoData] = useState<FormData>(INITIAL_VIDEO_STATE);
  const [staticData, setStaticData] = useState<FormData>(INITIAL_STATIC_STATE);
  const formData = skinMode === 'video' ? videoData : staticData;
  const [menData, setMenData] = useState(INITIAL_MEN_DATA);
  const menForm = menData[mode];
  const outputs = useMemo(() => {
    if (isMen) return generateMenOutputs(menForm, mode);
    return mode === 'video' ? generateVideoOutputs(formData) : generateStaticOutputs(formData);
  }, [isMen, mode, menForm, formData]);
  const [isLexiconOpen, setIsLexiconOpen] = useState(false);
  const [lexiconPage, setLexiconPage] = useState<'lexicon' | 'concept-themes'>('lexicon');
  const [lexiconQuery, setLexiconQuery] = useState('');

  const lexiconQueryNormalized = useMemo(() => lexiconQuery.trim().toLowerCase(), [lexiconQuery]);

  const lexiconMatches = (item: LexiconItem) => {
    const q = lexiconQueryNormalized;
    if (!q) return true;
    const hay = `${item.code} ${item.title} ${item.desc ?? ''}`.toLowerCase();
    return hay.includes(q);
  };

  const INTRO_THEME_FILTERED = useMemo(() => INTRO_THEME.filter(lexiconMatches), [lexiconQueryNormalized]);
  const HOOK_THEME_FILTERED = useMemo(() => HOOK_THEME.filter(lexiconMatches), [lexiconQueryNormalized]);
  const AUDIO_FILTERED = useMemo(() => AUDIO.filter(lexiconMatches), [lexiconQueryNormalized]);
  const VIDEO_CONCEPT_THEME_FILTERED = useMemo(() => VIDEO_CONCEPT_THEME.filter(lexiconMatches), [lexiconQueryNormalized]);
  const STATIC_CONCEPT_THEME_FILTERED = useMemo(() => STATIC_CONCEPT_THEME.filter(lexiconMatches), [lexiconQueryNormalized]);
  const CONCEPT_CLUSTER_FILTERED = useMemo(() => CONCEPT_CLUSTER.filter(lexiconMatches), [lexiconQueryNormalized]);
  const CONCEPT_THEME_GUIDES_FILTERED = useMemo(() => {
    if (!lexiconQueryNormalized) return CONCEPT_THEME_GUIDES;
    return CONCEPT_THEME_GUIDES.filter((item) => {
      const hay = [
        item.code,
        item.title,
        item.formats,
        item.goal,
        item.summary,
        item.note ?? '',
        ...item.whatIs.flatMap((step) => [step.label, step.desc]),
        ...item.dos,
        ...item.donts,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(lexiconQueryNormalized);
    });
  }, [lexiconQueryNormalized]);


  // Saved output library (local-only)
  const [savedNames, setSavedNames] = useState<SavedName[]>(() => {
    try {
      return parseSavedNames(localStorage.getItem(SAVED_NAMES_KEY));
    } catch {
      return [];
    }
  });
  const lastPersistedNames = useRef(savedNames);

  // Handle Mode Switch Defaults for Ratio
  useEffect(() => {
     if (skinMode === 'video' && !formData.ratio) updateField('ratio', '9x16');
     if (skinMode === 'static' && !formData.ratio) updateField('ratio', 'PAC');
  }, [skinMode]);

  // --- STRICT AUTO-CLEAR LOGIC ---
  // When switching to Ad Level, if a field has a "MIX" value (which is only allowed in Ad Set),
  // we must clear it to ensure valid propagation logic.
  useEffect(() => {
    if (skinLevel === 'ad-level') {
      const clears: Partial<FormData> = {};
      if (formData.graphic === 'MIX') clears.graphic = '';
      if (formData.age === 'AG-MIX') clears.age = '';
      if (formData.ratio === 'MIX') clears.ratio = '';

      if (Object.keys(clears).length > 0) {
        setCurrentData(prev => ({ ...prev, ...clears }));
      }
    }
  }, [skinLevel, skinMode, formData.graphic, formData.age, formData.ratio]);


  const setCurrentData = (updater: (prev: FormData) => FormData) => {
    if (skinMode === 'video') setVideoData(updater);
    else setStaticData(updater);
  };


  const updateField = (field: keyof FormData, value: string | boolean) => {
    setCurrentData(prev => ({ ...prev, [field]: value }));
  };

  const updateMenField = <K extends keyof MenFormData,>(field: K, value: MenFormData[K]) => {
    setMenData(prev => ({ ...prev, [mode]: { ...prev[mode], [field]: value } }));
  };

  // Static Concept # input should be numeric only (digits + optional dot).
  // Users enter ONLY the number (e.g. 1.01, 21.03, 111.01). The generator prefixes statS automatically.
  const sanitizeStaticConceptNumber = (raw: string): string => {
    if (!raw) return '';

    // If someone pastes legacy values like stat101 / statS101.01, strip the prefix first.
    let s = raw.replace(/^stat\s*s?/i, '');

    // Keep only digits and dots.
    s = s.replace(/[^0-9.]/g, '');

    // Keep only the first dot.
    const firstDot = s.indexOf('.');
    if (firstDot !== -1) {
      s = s.slice(0, firstDot) + '.' + s.slice(firstDot + 1).replace(/\./g, '');
    }

    return s;
  };

  const handleConceptChange = (v: string) => {
    if (mode === 'static') updateField('assetId', sanitizeStaticConceptNumber(v));
    else updateField('assetId', v);
  };

  const clearForm = () => {
    if (window.confirm("Clear all data?")) {
        if (isMen) setMenData(prev => ({ ...prev, [mode]: INITIAL_MEN_DATA[mode] }));
        else if (mode === 'video') setVideoData(INITIAL_VIDEO_STATE);
        else setStaticData(INITIAL_STATIC_STATE);
    }
  }

  // --- Saved name library (localStorage) ---
  useEffect(() => {
    if (lastPersistedNames.current === savedNames) return;
    try {
      localStorage.setItem(SAVED_NAMES_KEY, JSON.stringify(savedNames));
    } catch {
      window.alert('Saved names could not be stored. They are available until you close or reload this page.');
    }
    lastPersistedNames.current = savedNames;
  }, [savedNames]);

  const saveCurrentOutput = () => {
    const value = workLevel === 'ad-set' ? outputs.adSet : outputs.adLevel;
    if (!value) return;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      pod,
      mode,
      level: workLevel,
      value,
      createdAt: Date.now(),
    };
    setSavedNames(prev => {
      let retained = 1;
      return [entry, ...prev.filter(item => (item.pod ?? 'skin-health') !== pod || retained++ < 200)];
    });

    // Convenience: auto-increment Variant when saving Ad Level names.
    if (workLevel === 'ad-level') {
      const current = (isMen ? menForm.variant : formData.variant).trim();
      const setVariant = (value: string) => isMen ? updateMenField('variant', value) : updateField('variant', value);
      if (!current) {
        setVariant('a');
      } else {
        const idx = VARIANT_OPTIONS.indexOf(current);
        if (idx >= 0 && idx < VARIANT_OPTIONS.length - 1) {
          setVariant(VARIANT_OPTIONS[idx + 1]);
        }
      }
    }
  };

  const deleteSaved = (id: string) => setSavedNames(prev => prev.filter(x => x.id !== id));
  const clearSaved = () => {
    const pageLabel = `${isMen ? 'Men Pod • ' : ''}${mode.toUpperCase()} • ${workLevel === 'ad-set' ? 'Ad Set' : 'Ad'} Level`;
    if (window.confirm(`Clear saved names for ${pageLabel}?`)) {
      setSavedNames(prev => prev.filter(x => !((x.pod ?? 'skin-health') === pod && x.mode === mode && x.level === workLevel)));
    }
  };

  const visibleSaved = useMemo(() => {
    return savedNames.filter(x => (x.pod ?? 'skin-health') === pod && x.mode === mode && x.level === workLevel);
  }, [savedNames, pod, mode, workLevel]);


  // --- HELPER: CONTEXT AWARE OPTIONS ---
  // If we are at Ad Set Level, we allow "MIX". 
  // If we are at Ad Level, we forbid "MIX".
  const getGraphicOptions = () => {
    const base = mode === 'video' ? VIDEO_GRAPHIC_OPTIONS : STATIC_GRAPHIC_OPTIONS;
    return workLevel === 'ad-set' ? [...base, 'MIX'] : base;
  }

  const getAgeOptions = () => {
    const base = mode === 'video' ? VIDEO_AGE_OPTIONS : STATIC_AGE_OPTIONS;
    // Static Ad Set can be mixed, but Ad Level cannot.
    if (workLevel === 'ad-level' && mode === 'static') {
      return base.filter(o => o !== 'AG-MIX');
    }
    return base;
  }

  const getRatioOptions = () => {
    const base = mode === 'video' ? RATIO_OPTIONS : [...STATIC_RATIO_PREFIX, ...RATIO_OPTIONS];
    return workLevel === 'ad-set' ? [...base, 'MIX'] : base;
  }

  const currentVisualOptions = mode === 'video' ? VISUAL_THEME_OPTIONS_BASE : VISUAL_THEME_OPTIONS_STATIC;
  const currentThemeOptions = mode === 'video' ? VIDEO_THEME_OPTIONS : STATIC_THEME_OPTIONS;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col lg:flex-row font-sans overflow-hidden">
      
      {/* 1. SIDEBAR (NAVIGATION) */}
      <aside className="w-full lg:w-72 border-r border-zinc-900 bg-zinc-950 flex flex-col lg:h-screen lg:fixed left-0 top-0 z-20 shadow-2xl shadow-black">
        <div className="p-8 border-b border-zinc-900">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-[rgb(var(--pod-accent))] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgb(var(--pod-accent)/0.25)] shrink-0">
               <Megaphone className="text-black w-6 h-6" strokeWidth={2.5} />
             </div>
             <div className="flex flex-col leading-none">
               <h1 className="font-bold text-2xl text-white tracking-tight mb-1.5">Autonamer</h1>
               <p className="text-[rgb(var(--pod-accent))] text-[10px] font-bold uppercase tracking-[0.25em]">MKT Team V1.26</p>
             </div>
          </div>
        </div>

        <nav className="flex-1 p-4 lg:p-6 grid grid-cols-2 gap-2 lg:block lg:space-y-4">
          <div className="col-span-2 px-2 mb-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Select Work Level</div>
          
          <button
            onClick={() => setWorkLevel('ad-set')}
            className={`w-full group flex items-start gap-4 px-4 py-5 rounded-xl transition-all duration-300 border-l-[3px]
              ${workLevel === 'ad-set' 
                ? 'bg-[rgb(var(--pod-accent)/0.05)] text-[rgb(var(--pod-accent))] border-[rgb(var(--pod-accent))] shadow-[0_0_30px_rgb(var(--pod-accent)/0.05)]'
                : 'border-transparent text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}
            `}
          >
            <FolderOpen size={20} className={workLevel === 'ad-set' ? 'text-[rgb(var(--pod-accent))]' : 'text-zinc-600 group-hover:text-zinc-400'} />
            <div className="text-left">
              <span className={`block font-bold text-sm mb-1 ${workLevel === 'ad-set' ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`}>Ad Set Level</span>
              <span className="text-[11px] opacity-60 font-medium leading-tight block">Campaign & Testing Variables</span>
            </div>
          </button>

          <button
            onClick={() => setWorkLevel('ad-level')}
            className={`w-full group flex items-start gap-4 px-4 py-5 rounded-xl transition-all duration-300 border-l-[3px]
              ${workLevel === 'ad-level' 
                ? 'bg-[rgb(var(--pod-accent)/0.05)] text-[rgb(var(--pod-accent))] border-[rgb(var(--pod-accent))] shadow-[0_0_30px_rgb(var(--pod-accent)/0.05)]'
                : 'border-transparent text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'}
            `}
          >
            <FileText size={20} className={workLevel === 'ad-level' ? 'text-[rgb(var(--pod-accent))]' : 'text-zinc-600 group-hover:text-zinc-400'} />
            <div className="text-left">
              <span className={`block font-bold text-sm mb-1 ${workLevel === 'ad-level' ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`}>Ad Level</span>
              <span className="text-[11px] opacity-60 font-medium leading-tight block">Creative Execution Details</span>
            </div>
          </button>
        </nav>

        <div className="p-3 lg:p-6 border-t border-zinc-900 flex gap-2 lg:block lg:space-y-3 bg-zinc-950/50">
           <button 
             onClick={() => setIsLexiconOpen(true)}
             className="w-full flex items-center justify-center gap-2 text-zinc-500 hover:text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-wider transition-colors p-3 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800"
           >
             <Info size={14} />
             Lexicon
           </button>
           <button 
             onClick={clearForm}
             className="w-full flex items-center justify-center gap-2 text-zinc-600 hover:text-red-400 text-xs font-bold uppercase tracking-wider transition-colors p-3 rounded-lg hover:bg-red-950/10 border border-transparent hover:border-red-900/30"
           >
             <X size={14} />
             Reset Data
           </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div className="lg:ml-72 flex-1 min-w-0 flex flex-col lg:h-screen overflow-hidden bg-black relative">
        {/* Background Grid for texture */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none"></div>
        
        <div role="group" aria-label="Pod" className="flex flex-wrap gap-2 border-b border-zinc-900 bg-black/80 px-4 lg:px-8 py-3 z-10 shrink-0">
          {PODS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={pod === id} onClick={() => setPod(id)}
              className={`rounded-md border px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-[rgb(var(--pod-accent))] ${
                pod === id ? 'border-[rgb(var(--pod-accent)/0.4)] bg-[rgb(var(--pod-accent)/0.1)] text-[rgb(var(--pod-accent))]' : 'border-zinc-800 text-zinc-400 hover:text-white'
              }`}>
              {label}
            </button>
          ))}
        </div>
        {/* Top Bar: Tabs */}
        <header className="min-h-20 border-b border-zinc-900 bg-black/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-2 py-2 lg:py-0 px-4 lg:px-8 z-10 shrink-0">
           <div className="flex gap-1.5 bg-zinc-900/80 p-1.5 rounded-lg border border-zinc-800/50">
              <button
                onClick={() => setMode('video')}
                className={`
                  flex items-center gap-2.5 px-6 py-2 rounded-md text-xs font-bold tracking-widest transition-all duration-300 uppercase
                  ${mode === 'video' 
                    ? 'bg-zinc-800 text-[rgb(var(--pod-accent))] shadow-lg shadow-black/50 ring-1 ring-[rgb(var(--pod-accent)/0.2)]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}
                `}
              >
                <Clapperboard size={14} />
                Video Ads
              </button>
              <button
                onClick={() => setMode('static')}
                className={`
                  flex items-center gap-2.5 px-6 py-2 rounded-md text-xs font-bold tracking-widest transition-all duration-300 uppercase
                  ${mode === 'static' 
                    ? 'bg-zinc-800 text-[rgb(var(--pod-accent))] shadow-lg shadow-black/50 ring-1 ring-[rgb(var(--pod-accent)/0.2)]'
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}
                `}
              >
                <Image size={14} />
                Static Ads
              </button>
           </div>
           
           <div className="flex items-center gap-3 bg-zinc-900/40 px-4 py-2 rounded-full border border-zinc-800/50">
             <span className={`w-2 h-2 rounded-full ${workLevel === 'ad-set' ? 'bg-[rgb(var(--pod-accent))] animate-pulse shadow-[0_0_10px_rgb(var(--pod-accent))]' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`}></span>
             <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest">
               {workLevel === 'ad-set' ? 'Parent Configuration' : 'Child Asset Details'}
             </span>
           </div>
        </header>

        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden relative z-0">
          
          {/* 3. SCROLLABLE FORM AREA */}
          <main className="flex-1 min-w-0 lg:overflow-y-auto p-4 sm:p-8 lg:p-10 lg:pb-40 custom-scrollbar">
             {isMen ? <MenForm
               key={mode}
               mode={mode}
               level={workLevel}
               data={menForm}
               update={updateMenField}
               options={{
                 accounts: ACCOUNT_OPTIONS, trials: TRIAL_OPTIONS, tests: TEST_VAR_OPTIONS,
                 ratios: RATIO_OPTIONS, products: PRODUCT_CODE_OPTIONS, variants: VARIANT_OPTIONS,
                 hooks: HOOK_THEME_OPTIONS, visuals: currentVisualOptions, sounds: SOUND_OPTIONS,
                 ages: VIDEO_AGE_OPTIONS, ethnicities: ETHNICITY_OPTIONS,
               }}
             /> :
             <div className="max-w-3xl mx-auto space-y-12">
               
               {/* --- SHARED PARENT DATA --- */}
               <div className={`space-y-10 transition-all duration-500 ${workLevel === 'ad-level' ? 'opacity-60 grayscale-[0.5] hover:opacity-100 hover:grayscale-0' : 'opacity-100'}`}>
                  {/* Account / Header */}
                  <div className="bg-zinc-900/20 p-8 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-colors">
                    <h3 className="text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-widest mb-6 flex items-center gap-2">
                      <Layers size={14} /> Global Context
                    </h3>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                       <SelectField label="Ad Account" value={formData.account} onChange={(v) => updateField('account', v)} options={ACCOUNT_OPTIONS} />
                       <SelectField label="Product-Geo" value={formData.productGeo} onChange={(v) => updateField('productGeo', v)} options={PRODUCT_GEO_OPTIONS} />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                       <SelectField label="Trial Type" value={formData.trial} onChange={(v) => updateField('trial', v)} options={TRIAL_OPTIONS} />
                       <InputField label="Test #" value={formData.conceptId} onChange={(v) => updateField('conceptId', v)} placeholder="1.040" />
                    </div>
                  </div>

                  {/* Creative Strategy */}
                  <section>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <InputField
                        label={'Concept #'}
                        value={formData.assetId}
                        onChange={handleConceptChange}
                        placeholder={mode === 'video' ? 'vid025.01' : '11.01'}
                      />
                      <SelectField label="Focus" value={formData.focus} onChange={(v) => updateField('focus', v)} options={FOCUS_OPTIONS} />
                    </div>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <SelectField label="Concept Theme" value={formData.theme} onChange={(v) => updateField('theme', v)} options={currentThemeOptions} />
                      <InputField label="Short Concept Desc" value={formData.shortConceptDesc} onChange={(v) => updateField('shortConceptDesc', v)} placeholder="1-2 words (e.g. celeb-uncmpl)" />
                    </div>

                    {/* Ad Set: required codes (Excel Ad Set sections) */}
                    {workLevel === 'ad-set' && mode === 'video' && (
                      <div className="grid grid-cols-3 gap-6 mb-6">
                        <InputField label="SEQ Code" value={formData.seq} onChange={(v) => updateField('seq', v)} placeholder="SEQ1" />
                        <InputField label="Title Code" value={formData.title} onChange={(v) => updateField('title', v)} placeholder="T1" />
                        <InputField label="Intro Code" value={formData.intro} onChange={(v) => updateField('intro', v)} placeholder="V1" />
                      </div>
                    )}

                    {workLevel === 'ad-set' && mode === 'static' && (
                      <div className="grid grid-cols-3 gap-6 mb-6">
                        <InputField label="CAR Code" value={formData.carouselCode} onChange={(v) => updateField('carouselCode', v)} placeholder="CAR1" />
                        <InputField label="Title Code" value={formData.title} onChange={(v) => updateField('title', v)} placeholder="T1" />
                        <InputField label="Intro Code" value={formData.intro} onChange={(v) => updateField('intro', v)} placeholder="V1" />
                      </div>
                    )}

                    {/* Ad Set Specific: Test Variable + Test Desc (Excel: L + M) */}
                    {workLevel === 'ad-set' && (
                      <div className="grid grid-cols-2 gap-6">
                        <DataListField 
                          label="Test Variable (Ad Set)" 
                          value={formData.testVariable} 
                          onChange={(v) => updateField('testVariable', v)} 
                          options={TEST_VAR_OPTIONS}
                          placeholder="test-seq"
                        />
                        <InputField 
                          label="Test Desc (Ad Set)" 
                          value={formData.testDesc} 
                          onChange={(v) => updateField('testDesc', v)} 
                          placeholder="1-2 words (e.g. candice-king)"
                        />
                      </div>
                    )}
                  </section>

                  {/* Creative Specs (Context Aware) */}
                  <section>
                    <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-6 border-b border-zinc-800 pb-2">Specs</h3>
                    <div className="grid grid-cols-3 gap-6 mb-6">
                       <SelectField label="Age Tag" value={formData.age} onChange={(v) => updateField('age', v)} options={getAgeOptions()} />
                       <SelectField label="Ethnicity" value={formData.ethnicity} onChange={(v) => updateField('ethnicity', v)} options={ETHNICITY_OPTIONS} />
                       <SelectField label="Ratio" value={formData.ratio} onChange={(v) => updateField('ratio', v)} options={getRatioOptions()} />
                    </div>
                    <div className={`grid gap-6 ${mode === 'video' && workLevel === 'ad-level' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                       <SelectField label="Graphic" value={formData.graphic} onChange={(v) => updateField('graphic', v)} options={getGraphicOptions()} />
                       {(mode === 'video' && workLevel === 'ad-level') && (
                         <SelectField label="Sound" value={formData.sound} onChange={(v) => updateField('sound', v)} options={SOUND_OPTIONS} />
                       )}
                    </div>
                  </section>
               </div>

               {/* --- AD LEVEL SPECIFIC FIELDS --- */}
               {/* Only visible when Work Level is 'ad-level' */}
               {workLevel === 'ad-level' && (
                  <div className="pt-10 border-t-2 border-[rgb(var(--pod-accent))] animate-in slide-in-from-bottom-8 duration-700 relative">
                     <div className="absolute -top-3.5 left-0 bg-black pr-4 text-[rgb(var(--pod-accent))] text-sm font-bold uppercase tracking-widest flex items-center gap-2 shadow-[0_0_30px_rgba(0,0,0,1)]">
                        <FileText size={16} /> Creative Execution
                     </div>

                     {mode === 'video' ? (
                        <div className="space-y-8 mt-6">
                           <div className="grid grid-cols-3 gap-6">
                             <InputField label="SEQ Code" value={formData.seq} onChange={(v) => updateField('seq', v)} placeholder="SEQ1" />
                             <InputField label="Title Code" value={formData.title} onChange={(v) => updateField('title', v)} placeholder="T1" />
                             <InputField label="Intro Code" value={formData.intro} onChange={(v) => updateField('intro', v)} placeholder="V1" />
                           </div>
                           <div className="space-y-6 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800">
                             <InputField label="SEQ Desc (S-)" value={formData.seqDesc} onChange={(v) => updateField('seqDesc', v)} placeholder="exactly-looking-for" />
                             <div className="grid grid-cols-2 gap-6">
                               <MultiSelectField label="Hook Theme (T-)" value={formData.hookTheme} onChange={(v) => updateField('hookTheme', v)} options={HOOK_THEME_OPTIONS} />
                               <InputField label="Hook Desc" value={formData.hookDesc} onChange={(v) => updateField('hookDesc', v)} placeholder="ck-goto-hack" />
                             </div>
                             <div className="grid grid-cols-2 gap-6">
                               <MultiSelectField label="Visual Theme (V-)" value={formData.visualTheme} onChange={(v) => updateField('visualTheme', v)} options={currentVisualOptions} />
                               <InputField label="Visual Object" value={formData.visualObject} onChange={(v) => updateField('visualObject', v)} placeholder="candice-king" />
                             </div>
                           </div>
                        </div>
                     ) : (
                        <div className="space-y-8 mt-6">
                           <div className="grid grid-cols-3 gap-6">
                             <InputField label="CAR Code" value={formData.carouselCode} onChange={(v) => updateField('carouselCode', v)} placeholder="CAR1" />
                             <InputField label="Title Code" value={formData.title} onChange={(v) => updateField('title', v)} placeholder="T1" />
                             <InputField label="Intro Code" value={formData.intro} onChange={(v) => updateField('intro', v)} placeholder="V1" />
                           </div>

                           <div className="space-y-6 bg-zinc-900/30 p-6 rounded-2xl border border-zinc-800">
                             <InputField label="CAR Desc (S-)" value={formData.carouselDesc} onChange={(v) => updateField('carouselDesc', v)} placeholder="ingred-texture" />

                             <div className="grid grid-cols-2 gap-6">
                               <MultiSelectField label="Hook Theme (T-)" value={formData.hookTheme} onChange={(v) => updateField('hookTheme', v)} options={HOOK_THEME_OPTIONS} />
                               <InputField label="Title Desc" value={formData.titleDesc} onChange={(v) => updateField('titleDesc', v)} placeholder="tailored-formula" />
                             </div>

                             <div className="grid grid-cols-2 gap-6">
                               <MultiSelectField label="Visual Theme (V-)" value={formData.visualTheme} onChange={(v) => updateField('visualTheme', v)} options={currentVisualOptions} />
                               <InputField label="Visual Object" value={formData.visualObject} onChange={(v) => updateField('visualObject', v)} placeholder="spotshield" />
                             </div>

                             <InputField label="Visual Identifier (A-)" value={formData.visualIdentifier} onChange={(v) => updateField('visualIdentifier', v)} placeholder="splatter-ph" />
                           </div>
                        </div>
                     )}

                     {/* TECH & VARIANT (Ad Level Only) */}
                     <div className="mt-8 grid grid-cols-12 gap-6 items-end bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
                        <div className="col-span-3">
                           <SelectField label="Prod Code" value={formData.productCode} onChange={(v) => updateField('productCode', v)} options={PRODUCT_CODE_OPTIONS} />
                        </div>
                        <div className="col-span-5">
                           <InputField label="Base Project Code" value={formData.projectCode} onChange={(v) => updateField('projectCode', v)} placeholder="087.01-001" />
                        </div>
                        <div className="col-span-2">
                           <SelectField label="Variant" value={formData.variant} onChange={(v) => updateField('variant', v)} options={VARIANT_OPTIONS} placeholder="-" />
                        </div>
                        <div className="col-span-2">
                           <InputField label="Ad Text" value={formData.adTextCode} onChange={(v) => updateField('adTextCode', v)} placeholder="h2p2" />
                        </div>
                        <div className="col-span-12">
                           <InputField label="LANDING PAGE" value={formData.landingPage ?? ''} onChange={(v) => updateField('landingPage', v)} placeholder="lp123" />
                        </div>
                     </div>
                     <CheckboxField label="Include NCON (Non-Qualified Concept)" checked={formData.ncon} onChange={(v) => updateField('ncon', v)} />
                  </div>
               )}

               {/* AD SET PROJECT CODE (If we are in Ad Set mode, allow editing base code) */}
               {workLevel === 'ad-set' && (
                  <div className="pt-8 border-t border-zinc-800">
                    <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-6">Tracking Base</h3>
                    <div className="grid grid-cols-2 gap-6">
                       <SelectField label="Prod Code" value={formData.productCode} onChange={(v) => updateField('productCode', v)} options={PRODUCT_CODE_OPTIONS} />
                       <InputField label="Base Project Code" value={formData.projectCode} onChange={(v) => updateField('projectCode', v)} placeholder="087.01-001" />
                    </div>
                    <CheckboxField label="Include NCON (Non-Qualified Concept)" checked={formData.ncon} onChange={(v) => updateField('ncon', v)} />
                  </div>
               )}

             </div>}
          </main>

          {/* 4. RIGHT PANEL: OUTPUTS (Dynamic based on Work Level) */}
          <aside className="w-full lg:w-80 bg-zinc-950 border-l border-zinc-900 p-4 sm:p-8 flex flex-col shrink-0 shadow-2xl z-10">
             <div className="mb-10">
               <h2 className="text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                 <Sparkles size={14} /> Live Preview
               </h2>
               <p className="text-zinc-500 text-[11px] leading-relaxed">
                 Names are generated in real-time based on the selected Work Level.
               </p>
             </div>

             <div className="flex-1 overflow-y-auto space-y-8 custom-scrollbar pr-2">
               {workLevel === 'ad-set' ? (
                 <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                   <div className="bg-[rgb(var(--pod-accent)/0.1)] border border-[rgb(var(--pod-accent)/0.2)] p-4 rounded-lg mb-8">
                     <p className="text-[rgb(var(--pod-accent))] text-xs font-bold mb-1 uppercase tracking-wider">Active Mode</p>
                     <p className="text-zinc-400 text-xs">Generating Ad Set Level naming conventions.</p>
                   </div>
                   <CopyRow label="AD SET NAME" value={outputs.adSet} isPrimary={true} />
                   <div className="opacity-40 pointer-events-none grayscale">
                     <CopyRow label="AD LEVEL (Preview)" value={outputs.adLevel} />
                   </div>
                 </div>
               ) : (
                 <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                   <div className="bg-[rgb(var(--pod-accent)/0.1)] border border-[rgb(var(--pod-accent)/0.2)] p-4 rounded-lg mb-8">
                     <p className="text-[rgb(var(--pod-accent))] text-xs font-bold mb-1 uppercase tracking-wider">Active Mode</p>
                     <p className="text-zinc-400 text-xs">Generating Creative Asset names.</p>
                   </div>
                   <CopyRow label="AD LEVEL NAME" value={outputs.adLevel} isPrimary={true} />
                   <div className="opacity-40 pointer-events-none grayscale mt-8 pt-8 border-t border-zinc-900">
                     <CopyRow label="PARENT AD SET" value={outputs.adSet} />
                   </div>
                 </div>
               )}

               {/* Saved output library */}
               <div className="mt-10 pt-8 border-t border-zinc-900">
                 <div className="flex items-center justify-between mb-4">
                   <h3 className="text-zinc-400 text-[11px] font-bold uppercase tracking-widest">Saved Names</h3>
                   <div className="flex items-center gap-2">
                     <button
                       onClick={saveCurrentOutput}
                       className="flex items-center gap-2 px-3 py-2 rounded-md text-[10px] font-bold uppercase tracking-widest bg-zinc-900 border border-zinc-800 hover:border-[rgb(var(--pod-accent)/0.4)] hover:text-[rgb(var(--pod-accent))] transition-colors"
                       title="Save current output to your local library"
                     >
                       <Save size={14} /> Save
                     </button>
                     <button
                       onClick={clearSaved}
                       className="p-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-red-500/40 hover:text-red-400 transition-colors"
                       title="Clear library"
                     >
                       <Trash2 size={14} />
                     </button>
                   </div>
                 </div>

                 <p className="text-zinc-600 text-[11px] leading-relaxed mb-4">
                   Stored locally in this browser (no server). Use it to keep multiple ad names without erasing fields.
                 </p>

                 <div className="space-y-2">
                   {visibleSaved.slice(0, 30).map((entry) => (
                     <div key={entry.id} className="bg-zinc-900/40 border border-zinc-800 rounded-lg p-3">
                       <div className="flex items-start justify-between gap-3">
                         <div className="min-w-0">
                           <div className="flex items-center gap-2 mb-1">
                             <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{entry.level === 'ad-set' ? 'AD SET' : 'AD LEVEL'}</span>
                             <span className="text-[10px] text-zinc-700 font-mono">•</span>
                             <span className="text-[10px] text-zinc-600 font-mono">{new Date(entry.createdAt).toLocaleString()}</span>
                           </div>
                           <div className="text-[11px] font-mono text-zinc-300 break-all leading-relaxed">
                             {entry.value}
                           </div>
                         </div>

                         <div className="flex items-center gap-2 shrink-0">
                           <button
                             onClick={async () => {
                               try {
                                 await navigator.clipboard.writeText(entry.value);
                               } catch {
                                 window.alert('Could not copy. Select the saved name and copy it manually.');
                               }
                             }}
                             className="p-2 rounded-md border border-zinc-800 bg-black/20 hover:bg-[rgb(var(--pod-accent))] hover:text-black hover:border-[rgb(var(--pod-accent))] transition-all"
                             title="Copy"
                           >
                             <Copy size={14} />
                           </button>
                           <button
                             onClick={() => deleteSaved(entry.id)}
                             className="p-2 rounded-md border border-zinc-800 bg-black/20 hover:border-red-500/40 hover:text-red-400 transition-colors"
                             title="Delete"
                           >
                             <Trash2 size={14} />
                           </button>
                         </div>
                       </div>
                     </div>
                   ))}

                   {visibleSaved.length === 0 && (
                     <div className="text-zinc-600 text-sm italic">No saved names yet.</div>
                   )}
                 </div>
               </div>
             </div>
          </aside>

        </div>
      </div>

      {/* Lexicon Modal */}
      {isLexiconOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-zinc-950 border border-zinc-800 w-full max-w-5xl rounded-2xl relative shadow-[0_0_100px_rgb(var(--pod-accent)/0.15)] flex flex-col max-h-[90vh] overflow-hidden">
              
              <div className="flex items-center justify-between p-6 border-b border-zinc-800 bg-zinc-900/80">
                <div className="flex items-center gap-4">
                  <div className="bg-[rgb(var(--pod-accent))] p-2 rounded-lg">
                    <BookOpen className="text-black" size={20} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold tracking-wide text-lg">MKT Lexicon</h3>
                    <p className="text-xs text-[rgb(var(--pod-accent))] uppercase tracking-widest font-bold">Naming Conventions Reference</p>
                  </div>
                </div>
                <button onClick={() => { setIsLexiconOpen(false); setLexiconQuery(''); setLexiconPage('lexicon'); }} className="text-zinc-500 hover:text-white transition-colors bg-black/40 p-2 rounded-full hover:bg-zinc-800">
                  <X size={24} />
                </button>
              </div>

              <div className="overflow-y-auto custom-scrollbar bg-black/50">
                <div className="sticky top-0 z-20 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-900 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
                  <div className="px-10 pt-6 pb-5 space-y-5">
                    <div className="flex items-end justify-between gap-6">
                      <div>
                        <div className="text-zinc-500 text-xs font-bold uppercase tracking-[0.24em] mb-3">Pages</div>
                        <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
                          {lexiconPage === 'lexicon'
                            ? 'Search codes, titles, and naming references without leaving the modal.'
                            : 'Review concept-theme strategy, goal, and structure in a cleaner two-page layout.'}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 bg-black/30 border border-zinc-800 rounded-2xl p-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setLexiconPage('lexicon')}
                          className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all ${
                            lexiconPage === 'lexicon'
                              ? 'bg-[rgb(var(--pod-accent))] text-black shadow-[0_0_24px_rgb(var(--pod-accent)/0.18)]'
                              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                          }`}
                        >
                          Lexicon
                        </button>
                        <button
                          type="button"
                          onClick={() => setLexiconPage('concept-themes')}
                          className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all ${
                            lexiconPage === 'concept-themes'
                              ? 'bg-[rgb(var(--pod-accent))] text-black shadow-[0_0_24px_rgb(var(--pod-accent)/0.18)]'
                              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                          }`}
                        >
                          Concept Themes
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] shrink-0">Search</div>
                      <input
                        value={lexiconQuery}
                        onChange={(e) => setLexiconQuery(e.target.value)}
                        placeholder={lexiconPage === 'lexicon' ? 'Type to filter (code, title, description)...' : 'Filter themes, steps, dos and donts...'}
                        className="flex-1 bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--pod-accent)/0.3)]"
                      />
                      {lexiconQueryNormalized && (
                        <button
                          type="button"
                          onClick={() => setLexiconQuery('')}
                          className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white bg-black/40 border border-zinc-800 rounded-lg px-3 py-2"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-10 pb-10 pt-8">
                  {lexiconPage === 'lexicon' ? (
                    <div className="space-y-12">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                          <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                            Intro Theme
                          </h4>
                          <ul className="space-y-3 text-sm text-zinc-400">
                            {INTRO_THEME_FILTERED.map((i) => (
                              <li key={i.code} className="flex items-start gap-4 p-2 hover:bg-zinc-900 rounded">
                                <strong className="text-white font-mono w-16 shrink-0 bg-zinc-800 text-center rounded py-1">
                                  {i.code}
                                </strong>
                                <span>
                                  <span className="text-white">{i.title}</span>
                                  {i.desc ? <span className="text-zinc-500"> — {i.desc}</span> : null}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                            Hook Theme
                          </h4>
                          <ul className="space-y-3 text-sm text-zinc-400">
                            {HOOK_THEME_FILTERED.map((i) => (
                              <li key={i.code} className="flex items-start gap-4 p-2 hover:bg-zinc-900 rounded">
                                <strong className="text-white font-mono w-16 shrink-0 bg-zinc-800 text-center rounded py-1">
                                  {i.code}
                                </strong>
                                <span>
                                  <span className="text-white">{i.title}</span>
                                  {i.desc ? <span className="text-zinc-500"> — {i.desc}</span> : null}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                          <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                            Audio
                          </h4>
                          <ul className="space-y-3 text-sm text-zinc-400">
                            {AUDIO_FILTERED.map((i) => (
                              <li key={i.code} className="flex items-start gap-4 p-2 hover:bg-zinc-900 rounded">
                                <strong className="text-white font-mono w-16 shrink-0 bg-zinc-800 text-center rounded py-1">
                                  {i.code}
                                </strong>
                                <span>
                                  <span className="text-white">{i.title}</span>
                                  {i.desc ? <span className="text-zinc-500"> — {i.desc}</span> : null}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                            Video Concept Theme
                          </h4>
                          <ul className="space-y-3 text-sm text-zinc-400">
                            {VIDEO_CONCEPT_THEME_FILTERED.map((i) => (
                              <li key={i.code} className="flex items-start gap-4 p-2 hover:bg-zinc-900 rounded">
                                <strong className="text-white font-mono w-16 shrink-0 bg-zinc-800 text-center rounded py-1">
                                  {i.code}
                                </strong>
                                <span>
                                  <span className="text-white">{i.title}</span>
                                  {i.desc ? <span className="text-zinc-500"> — {i.desc}</span> : null}
                                </span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-10">
                            <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                              Static Concept Theme
                            </h4>
                            <ul className="space-y-3 text-sm text-zinc-400">
                              {STATIC_CONCEPT_THEME_FILTERED.map((i) => (
                                <li key={i.code} className="flex items-start gap-4 p-2 hover:bg-zinc-900 rounded">
                                  <strong className="text-white font-mono w-16 shrink-0 bg-zinc-800 text-center rounded py-1">
                                    {i.code}
                                  </strong>
                                  <span>
                                    <span className="text-white">{i.title}</span>
                                    {i.desc ? <span className="text-zinc-500"> — {i.desc}</span> : null}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em] mb-6 border-b border-zinc-800 pb-3">
                          Concept Cluster
                        </h4>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-zinc-400">
                          {CONCEPT_CLUSTER_FILTERED.map((c) => (
                            <div
                              key={c.code}
                              className="p-3 border border-zinc-800 rounded-lg hover:border-zinc-600 transition-colors"
                            >
                              <span className="text-[rgb(var(--pod-accent))] font-bold block mb-1 font-mono">{c.code}</span>
                              {c.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                        {CONCEPT_THEME_GUIDES_FILTERED.map((theme) => (
                          <article
                            key={theme.code}
                            className="rounded-[28px] border border-zinc-800 bg-black/70 p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.015)]"
                          >
                            <div className="flex items-start justify-between gap-4 mb-6">
                              <div>
                                <div className="text-[rgb(var(--pod-accent))] font-mono text-3xl font-bold tracking-tight mb-2">{theme.code}</div>
                                <h4 className="text-white text-2xl font-bold leading-tight">{theme.title}</h4>
                              </div>
                              <span className="shrink-0 text-[11px] font-bold uppercase tracking-[0.24em] text-zinc-400 border border-zinc-800 rounded-full px-4 py-2">
                                {theme.formats}
                              </span>
                            </div>

                            <div className="mb-6">
                              <div className="text-zinc-500 text-[11px] font-bold uppercase tracking-[0.22em] mb-2">Goal</div>
                              <p className="text-zinc-200 text-lg leading-relaxed">{theme.goal}</p>
                              <p className="text-zinc-500 text-sm leading-relaxed mt-3">{theme.summary}</p>
                            </div>

                            {theme.whatIs.length > 0 ? (
                              <div className="mb-6">
                                <div className="text-zinc-500 text-[11px] font-bold uppercase tracking-[0.22em] mb-3">What Is</div>
                                <div className="space-y-3">
                                  {theme.whatIs.map((step) => (
                                    <div
                                      key={`${theme.code}-${step.label}`}
                                      className="grid grid-cols-[88px,1fr] gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/70 px-4 py-4"
                                    >
                                      <div className="text-[rgb(var(--pod-accent))] text-xs font-bold uppercase tracking-[0.22em]">{step.label}</div>
                                      <p className="text-zinc-300 text-sm leading-relaxed">{step.desc}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : null}

                            {theme.note ? (
                              <div className="mb-6 rounded-2xl border border-[rgb(var(--pod-accent)/0.2)] bg-[rgb(var(--pod-accent)/0.05)] px-4 py-4 text-sm leading-relaxed text-zinc-300">
                                {theme.note}
                              </div>
                            ) : null}

                            {(theme.dos.length > 0 || theme.donts.length > 0) ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5">
                                  <div className="text-[rgb(var(--pod-accent))] text-[11px] font-bold uppercase tracking-[0.22em] mb-3">Do</div>
                                  <ul className="space-y-2 text-sm text-zinc-300 leading-relaxed">
                                    {theme.dos.map((item) => (
                                      <li key={`${theme.code}-do-${item}`} className="flex items-start gap-2">
                                        <ChevronRight size={14} className="mt-1 shrink-0 text-[rgb(var(--pod-accent))]" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5">
                                  <div className="text-zinc-400 text-[11px] font-bold uppercase tracking-[0.22em] mb-3">Dont</div>
                                  <ul className="space-y-2 text-sm text-zinc-400 leading-relaxed">
                                    {theme.donts.map((item) => (
                                      <li key={`${theme.code}-dont-${item}`} className="flex items-start gap-2">
                                        <ChevronRight size={14} className="mt-1 shrink-0 text-zinc-500" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            ) : null}
                          </article>
                        ))}
                      </div>

                      {CONCEPT_THEME_GUIDES_FILTERED.length === 0 ? (
                        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-8 text-zinc-500 text-sm">
                          No concept themes matched that filter. Tiny gremlin, zero results.
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
}

export default App;
