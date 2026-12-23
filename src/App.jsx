import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  Bot,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  Edit3,
  Film,
  FolderOpen,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Lock,
  Mic,
  MicOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Undo2,
  Unlock,
  Upload,
  UserSquare2,
  Wand2,
  Wrench,
  X,
  ZoomIn
} from 'lucide-react';

const STORAGE_KEY = 'framecraft_studio_state_v2';

const WORKFLOW_STEPS = [
  { id: 1, title: 'Setup Produksi', desc: 'Engine, durasi, rasio & style', icon: Layers },
  { id: 2, title: 'Brief & Aset', desc: 'Master Face, Body & referensi', icon: ImageIcon },
  { id: 3, title: 'Master Shot', desc: 'Storyboard, Lip Sync & parameter', icon: Film },
  { id: 4, title: 'Visual Generator', desc: 'Generate, revisi & approve gambar', icon: Wand2 },
  { id: 5, title: 'Prompt Studio', desc: 'Live generator & edit manual', icon: Terminal },
  { id: 6, title: 'Character Sheet', desc: 'Grid 3×3 referensi karakter', icon: UserSquare2 },
  { id: 7, title: 'QC & Diagnosa', desc: 'Checklist & troubleshooting', icon: Wrench }
];

const ENGINE_OPTIONS = [
  'Flow Omni / Flow-Veo',
  'Seedance',
  'Kling',
  'Engine lain (Custom)'
];

const DURATION_OPTIONS = [
  '5 detik',
  '8 detik',
  '10 detik',
  '15 detik',
  '20 detik',
  '30 detik'
];

const RATIO_OPTIONS = [
  { id: '9:16', short: '9:16 vertical', label: '9:16 — Vertikal (Reels/TikTok/Shorts)' },
  { id: '16:9', short: '16:9 horizontal', label: '16:9 — Horizontal (YouTube)' },
  { id: '1:1', short: '1:1 square', label: '1:1 — Square (Feed)' }
];

const AUDIO_OPTIONS = [
  'Ambient only',
  'Dialog/narasi dan audio native dari engine',
  'Visual saja, audio diselesaikan saat editing'
];

const STYLE_OPTIONS = [
  'UGC Natural / Creator Content',
  'Commercial / TVC',
  'Product Review / Demonstration',
  'Vlog / Day-in-the-Life / BTS',
  'Testimonial / Interview',
  'Storytelling / Skit / Drama',
  'Documentary / Street / Observational',
  'Educational / Explainer',
  'Lifestyle / Aesthetic',
  'Hybrid / Custom'
];

const HANDHELD_PROFILES = [
  {
    id: 'standing',
    label: 'Standing / Casual Observer',
    desc: 'Ayunan tangan natural ringan-sedang, napas halus, slight wrist roll.',
    prompt: 'Handheld rear-camera footage physically held by a person standing casually. Noticeable irregular low-to-moderate hand sway, natural vertical bob from breathing, slight wrist roll, gentle drift, and slightly delayed human reframing.'
  },
  {
    id: 'walking',
    label: 'Walking / Following Subject',
    desc: 'Guncangan langkah ritmis yang organik, mengikuti pergerakan subjek.',
    prompt: 'Handheld rear-camera footage recorded while walking naturally alongside the subject. Perceptible rhythmic step bob, organic horizontal sway, reactive reframing as the subject moves, slight wrist roll.'
  },
  {
    id: 'boat',
    label: 'Moving Vehicle / Boat',
    desc: 'Gerakan mengayun dari kendaraan/perahu ditambah koreksi tangan operator.',
    prompt: 'Handheld rear-camera footage physically held by a person on a moving boat/vehicle. Noticeable irregular low-to-moderate hand sway combined with natural vertical bob from motion and swells, slight wrist roll, and delayed human reframing.'
  },
  {
    id: 'restrained',
    label: 'Restrained / Product Focus',
    desc: 'Lebih stabil untuk demo produk detail namun tetap terasa dipegang manusia.',
    prompt: 'Restrained handheld rear-camera smartphone footage. Steady yet organically human framing with minimal gentle drift, subtle breathing sway, crisp focus on product details, no gimbal-smooth robotic paths.'
  }
];

const ASSET_ROLES = [
  { id: 'MASTER_FACE', label: 'Master Face (Wajah Utama)', defaultCtrl: 'Facial geometry, eyes, nose, lips, skin tone, hairline, exact identity anchor' },
  { id: 'MASTER_BODY', label: 'Master Body (Proporsi Tubuh — tanpa background)', defaultCtrl: 'Body proportions, height, build, silhouette, posture ONLY (do NOT use background as location)' },
  { id: 'CHAR_SHEET', label: 'Character Sheet (Referensi 3×3 / Multi-angle)', defaultCtrl: 'Multi-angle identity consistency, side/back profile continuity' },
  { id: 'OUTFIT', label: 'Outfit / Wardrobe', defaultCtrl: 'Clothing style, fabric texture, colors, footwear, accessories' },
  { id: 'LOCATION', label: 'Location / Background (Geografi & Cahaya)', defaultCtrl: 'Architecture, layout, materials, environment, natural light direction' },
  { id: 'PRODUCT', label: 'Product / Packaging', defaultCtrl: 'Exact shape, proportions, label, logo, colors' },
  { id: 'PROPS', label: 'Props (Properti Pendukung)', defaultCtrl: 'Object scale, placement, material interaction' },
  { id: 'START_FRAME', label: 'Start Frame (Keyframe Awal)', defaultCtrl: 'Opening pose, framing, lighting, and prop positions at 0:00' },
  { id: 'END_FRAME', label: 'End Frame (Keyframe Akhir)', defaultCtrl: 'Closing pose, framing, and prop positions at clip end' }
];

const SHOT_SIZE_PRESETS = ['Extreme Close-Up (ECU)', 'Close-Up (CU)', 'Medium Close-Up (MCU)', 'Medium Shot (MS)', 'Medium-Wide Shot (MWS)', 'Wide Shot (WS)', 'Full-Body Shot', 'Establishing Shot'];
const CAMERA_ANGLE_PRESETS = ['Eye-level (Friend POV)', 'Slight Low-Angle', 'Low-Angle Hero', 'Slight High-Angle', 'Over-the-Shoulder (OTS)', 'Front 3/4 Angle', 'Side Profile (90°)', 'Rear 3/4 Angle'];
const MOVEMENT_PRESETS = ['Handheld Irregular Sway (UGC)', 'Handheld Walking Bounce', 'Static / Locked-off', 'Gentle Reactive Reframing', 'Slow Push-In', 'Pan Following Subject', 'Tracking Side Shot', 'Subtle Drift'];
const STYLE_SHOT_PRESETS = ['UGC Natural / Raw iPhone', 'Product Demo / Hands-On', 'Commercial / Clean Hero', 'Candid Vlog / BTS', 'Testimonial / Direct Eye Contact', 'Observational Documentary', 'Lifestyle / Aspirational'];
const EXPRESSION_PRESETS = ['Neutral Relaxed', 'Warm Genuine Smile', 'Subtle Focused Look', 'Excited / Enthusiastic', 'Calm Content / Satisfied', 'Surprised / Curious', 'Thoughtful / Listening'];
const GESTURE_PRESETS = ['Holding object calmly', 'Natural hand movement while speaking', 'Gently nodding', 'Looking toward horizon/view', 'Adjusting grip / opening cap', 'Relaxed idle posture', 'Pointing/demonstrating detail'];
const LIGHTING_PRESETS = ['Follow Location Reference (Natural)', 'Single Hard Daylight Key Light', 'Soft Window Daylight', 'Overcast Even Daylight', 'Golden Hour Side Light', 'Indoor Ambient Warm-Neutral', 'Clean Flat Studio Light'];
const COLOR_TONE_PRESETS = ['Neutral WB (True-to-Reference)', 'Natural Warm Skin, Clean Whites', 'Cool Morning Fresh', 'High-Contrast Realistic', 'Restrained Smartphone HDR', 'Muted Earthy Natural'];
const TRANSITION_PRESETS = ['Hard Cut', 'Match Cut', 'Continuous Take (No Cut)', 'Action Cut', 'Soft Fade to Next', 'Whip Pan Natural'];
const END_STATE_PRESETS = ['Calm resting pose looking at camera', 'Holding product steadily at chest level', 'Looking toward view/horizon', 'Ready for handoff to next part', 'Hands lowered after action settle', 'Smile and gentle exhale'];

const QC_ITEMS = [
  'Master Face & Master Body sudah dipisahkan (Master Body tanpa background)',
  'Tidak ada konflik pencahayaan antara shot dan referensi Lokasi',
  'Rasio dan durasi total shot sudah sesuai target Part',
  'Dialog eksplisit hanya terisi jika memang diminta (tidak ada dialog fiktif)',
  'Pergerakan kamera sesuai profil iPhone 17 Pro Max handheld',
  'End state setiap Part siap disambungkan ke Start state Part berikutnya'
];

const TROUBLESHOOTING_ISSUES = [
  {
    id: 'ugc-rigid',
    title: 'UGC terasa terlalu kaku / AI-default',
    fixes: [
      'Pastikan style dominan adalah UGC Natural / Creator Content.',
      'Hapus komposisi simetris yang terlalu sempurna atau bahasa gimbal/dolly.',
      'Gunakan movement "Handheld Irregular Sway (UGC)" dengan ayunan tangan natural.',
      'Biarkan karakter melakukan aktivitas wajar (tidak sekadar berpose ke kamera).'
    ]
  },
  {
    id: 'face-morph',
    title: 'Wajah berubah / morphing antar shot',
    fixes: [
      'Pisahkan aset MASTER_FACE dari MASTER_BODY.',
      'Kunci struktur wajah di [IDENTITY & OUTFIT LOCK] tanpa deskripsi berlebihan yang bertentangan.',
      'Gunakan Character Sheet 3×3 untuk shot dengan perubahan sudut ekstrem (samping/belakang).'
    ]
  },
  {
    id: 'body-bg',
    title: 'Background Master Body ikut terbawa ke video',
    fixes: [
      'Pastikan role aset tubuh adalah MASTER_BODY (bukan LOCATION).',
      'Prompt studio otomatis menambahkan penegasan "BODY PROPORTIONS ONLY — DO NOT USE ITS BACKGROUND".',
      'Unggah foto lokasi terpisah dengan role LOCATION.'
    ]
  },
  {
    id: 'hand-glitch',
    title: 'Tangan / jari glitch saat memegang produk',
    fixes: [
      'Kurangi menjadi satu aksi utama per shot.',
      'Kurangi intensitas guncangan kamera menjadi "Restrained / Product Focus" saat kontak presisi.',
      'Tentukan posisi tangan dengan jelas pada deskripsi aksi (mis. holding with both hands).'
    ]
  }
];

function EditableSelect({ label, value, onChange, options, placeholder = 'Pilih atau ketik manual...' }) {
  const isCustomValue = value && !options.includes(value);
  const [customMode, setCustomMode] = useState(isCustomValue);

  useEffect(() => {
    if (value && !options.includes(value)) {
      setCustomMode(true);
    }
  }, [value, options]);

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
          {label}
        </label>
      )}
      {!customMode ? (
        <select
          value={options.includes(value) ? value : '__custom__'}
          onChange={(e) => {
            if (e.target.value === '__custom__') {
              setCustomMode(true);
            } else {
              onChange(e.target.value);
            }
          }}
          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
          <option value="__custom__">✏️ Custom (Ketik Manual...)</option>
        </select>
      ) : (
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-amber-500/60 text-xs text-amber-200 focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => setCustomMode(false)}
            className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 border border-slate-700 shrink-0 cursor-pointer"
            title="Kembali ke Preset"
          >
            List
          </button>
        </div>
      )}
    </div>
  );
}

const SAMPLE_PROJECT = {
  brief: {
    title: 'Amira — Puncak Kelimutu',
    coreMessage: 'Menikmati suasana sejuk pagi di puncak Kelimutu ditemani Pop Mie hangat dan air mineral.',
    hook: 'Uap panas Pop Mie di tengah udara dingin puncak gunung.',
    constraints: 'Wajah & proporsi tubuh harus konsisten, tanpa background dari Master Body.'
  },
  assets: [
    { id: 'MASTER_FACE_01', role: 'MASTER_FACE', file: 'master_face.png', control: 'Amira — wajah utama, mata, hidung, bibir, skin tone, hairline' },
    { id: 'MASTER_BODY_01', role: 'MASTER_BODY', file: 'master_body.png', control: 'Amira — tinggi 165cm, proporsi tubuh (TANPA background lokasi)' },
    { id: 'OUTFIT_01', role: 'OUTFIT', file: 'outfit_amira.png', control: 'Tank top hitam, celana kargo hitam, sepatu boots krem/tan' },
    { id: 'LOCATION_01', role: 'LOCATION', file: 'kelimutu_4.jpg', control: 'Undakan batu kali puncak Kelimutu, dinding relief gelap, pedagang lokal lapak terpal oranye & termos air panas' },
    { id: 'PRODUCT_01', role: 'PRODUCT', file: 'popmie_ayam.jpg', control: 'Cup Pop Mie Rasa Ayam (merah-biru-putih) dengan uap panas dan garpu plastik' },
    { id: 'PRODUCT_02', role: 'PRODUCT', file: 'le_minerale.jpg', control: 'Botol Le Minerale tertutup, diletakkan di undakan batu samping Amira' }
  ],
  handheldMode: 'standing',
  parts: [
    {
      id: 'part-1',
      title: 'Part 1 — Menikmati Pop Mie Panas',
      timeRange: '0:00–0:10',
      shots: [
        {
          id: 'SHOT_01',
          time: '0:00–0:03',
          durationSec: 3,
          shotSize: 'Medium Shot (MS)',
          angle: 'Eye-level (Friend POV)',
          movement: 'Handheld Irregular Sway (UGC)',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Warm Genuine Smile',
          gesture: 'Holding object calmly',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Continuous Take (No Cut)',
          action: 'Amira sits on the Kelimutu stone step holding the steaming Pop Mie cup with both hands, gently blowing on the hot noodles and smiling relaxed toward the camera.',
          dialogue: '',
          ambience: 'Gentle mountain wind ambience, soft distant vendor chatter.',
          sfx: '',
          endState: 'Holding product steadily at chest level'
        },
        {
          id: 'SHOT_02',
          time: '0:03–0:07',
          durationSec: 4,
          shotSize: 'Medium Shot (MS)',
          angle: 'Eye-level (Friend POV)',
          movement: 'Gentle Reactive Reframing',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Calm Content / Satisfied',
          gesture: 'Adjusting grip / opening cap',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Continuous Take (No Cut)',
          action: 'Amira lifts a forkful of steaming noodles, takes a warm calm slurp, and relaxes her shoulders enjoying the cool mountain air.',
          dialogue: '',
          ambience: 'Steady cool mountain breeze.',
          sfx: 'Subtle warm noodle slurp, light plastic fork tap.',
          endState: 'Hands lowered after action settle'
        },
        {
          id: 'SHOT_03',
          time: '0:07–0:10',
          durationSec: 3,
          shotSize: 'Medium Shot (MS)',
          angle: 'Front 3/4 Angle',
          movement: 'Subtle Drift',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Warm Genuine Smile',
          gesture: 'Looking toward horizon/view',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Action Cut',
          action: 'She briefly glances sideways toward the open misty peak view, then looks back at the camera with a soft subtle smile while resting the cup.',
          dialogue: '',
          ambience: 'Mountain breeze.',
          sfx: 'Soft satisfied exhale.',
          endState: 'Ready for handoff to next part'
        }
      ]
    },
    {
      id: 'part-2',
      title: 'Part 2 — Menikmati Suasana & Air Mineral',
      timeRange: '0:10–0:20',
      shots: [
        {
          id: 'SHOT_04',
          time: '0:10–0:14',
          durationSec: 4,
          shotSize: 'Medium Shot (MS)',
          angle: 'Eye-level (Friend POV)',
          movement: 'Handheld Irregular Sway (UGC)',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Neutral Relaxed',
          gesture: 'Adjusting grip / opening cap',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Continuous Take (No Cut)',
          action: 'Amira rests her Pop Mie cup safely on her lap/stone step, picks up the Le Minerale bottle sitting beside her, twists the cap open smoothly, and takes a refreshing sip.',
          dialogue: '',
          ambience: 'Steady mountain wind.',
          sfx: 'Soft plastic cap twist click, natural swallow.',
          endState: 'Holding product steadily at chest level'
        },
        {
          id: 'SHOT_05',
          time: '0:14–0:20',
          durationSec: 6,
          shotSize: 'Medium-Wide Shot (MWS)',
          angle: 'Front 3/4 Angle',
          movement: 'Pan Following Subject',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Warm Genuine Smile',
          gesture: 'Looking toward horizon/view',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Soft Fade to Next',
          action: 'She closes the bottle casually, glances back toward the Kelimutu landscape enjoying the calm morning air, and smiles naturally at her friend filming.',
          dialogue: 'Enak banget...',
          ambience: 'Soft ambient mountain wind.',
          sfx: '',
          endState: 'Calm resting pose looking at camera'
        }
      ]
    }
  ]
};

export default function App() {
  const saved = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [activeStep, setActiveStep] = useState(saved?.activeStep || 1);
  const [setup, setSetup] = useState(saved?.setup || {
    engine: 'Flow Omni / Flow-Veo',
    duration: '10 detik',
    ratio: '9:16',
    audio: 'Ambient only',
    style: 'UGC Natural / Creator Content'
  });
  const [brief, setBrief] = useState(saved?.brief || {
    title: '',
    coreMessage: '',
    hook: '',
    constraints: ''
  });
  const [assets, setAssets] = useState(saved?.assets || [
    { id: 'MASTER_FACE_01', role: 'MASTER_FACE', file: 'master_face.png', control: 'Facial geometry, eyes, nose, lips, skin tone, hairline' },
    { id: 'MASTER_BODY_01', role: 'MASTER_BODY', file: 'master_body.png', control: 'Body proportions, height, build, silhouette ONLY (do NOT use background as location)' },
    { id: 'LOCATION_01', role: 'LOCATION', file: 'lokasi_referensi.jpg', control: 'Tata letak ruangan/lokasi, pencahayaan alami' }
  ]);
  const [handheldMode, setHandheldMode] = useState(saved?.handheldMode || 'standing');
  const [parts, setParts] = useState(saved?.parts || [
    {
      id: 'part-1',
      title: 'Part 1 — Klip Pembuka',
      timeRange: '0:00–0:10',
      shots: [
        {
          id: 'SHOT_01',
          time: '0:00–0:03',
          durationSec: 3,
          shotSize: 'Medium Shot (MS)',
          angle: 'Eye-level (Friend POV)',
          movement: 'Handheld Irregular Sway (UGC)',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Neutral Relaxed',
          gesture: 'Relaxed idle posture',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Continuous Take (No Cut)',
          action: 'Subject enters frame naturally or looks toward the camera with a relaxed expression, setting up the hook moment.',
          dialogue: '',
          ambience: 'Natural ambient environment sound matching the location.',
          sfx: '',
          endState: 'Calm resting pose looking at camera'
        },
        {
          id: 'SHOT_02',
          time: '0:03–0:10',
          durationSec: 7,
          shotSize: 'Medium Shot (MS)',
          angle: 'Eye-level (Friend POV)',
          movement: 'Gentle Reactive Reframing',
          style: 'UGC Natural / Raw iPhone',
          expression: 'Warm Genuine Smile',
          gesture: 'Holding object calmly',
          lighting: 'Follow Location Reference (Natural)',
          colorTone: 'Neutral WB (True-to-Reference)',
          transition: 'Hard Cut',
          action: 'Subject performs the main action calmly and authentically, interacting naturally with the product or environment.',
          dialogue: '',
          ambience: 'Natural ambient environment sound.',
          sfx: 'Subtle realistic SFX matching the action.',
          endState: 'Ready for handoff to next part'
        }
      ]
    }
  ]);
  const [charSheet, setCharSheet] = useState(saved?.charSheet || {
    name: 'Karakter Utama',
    gender: 'Female',
    height: '165',
    weight: '54',
    hair: 'Natural dark brown hair',
    wardrobe: 'Casual everyday outfit matching project brief',
    notes: 'Natural skin texture, friendly authentic expression, balanced realistic proportions.'
  });
  const [qcChecks, setQcChecks] = useState(saved?.qcChecks || {});
  const [selectedIssue, setSelectedIssue] = useState(TROUBLESHOOTING_ISSUES[0].id);
  const [copiedKey, setCopiedKey] = useState(null);
  const [newAssetRole, setNewAssetRole] = useState('PRODUCT');
  const [lightboxAsset, setLightboxAsset] = useState(null);
  const [storageWarning, setStorageWarning] = useState(false);
  const [customPrompts, setCustomPrompts] = useState(saved?.customPrompts || {});
  const [saveToast, setSaveToast] = useState('');
  const [shotVisuals, setShotVisuals] = useState(saved?.shotVisuals || {});
  const [shotGenStatus, setShotGenStatus] = useState({});
  const [shotGenErrors, setShotGenErrors] = useState({});
  const [revisionInputs, setRevisionInputs] = useState({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);

  // AI Auto Director state (persisted via autosave & Save/Load JSON)
  const [aiDirector, setAiDirector] = useState(saved?.aiDirector || {
    premise: '',
    goal: '',
    audience: '',
    extraDirection: '',
    partCount: 2,
    durationPerPart: 10,
    shotsPerPart: 3
  });
  const [storyDev, setStoryDev] = useState(saved?.storyDev || null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiReviseInputs, setAiReviseInputs] = useState({});
  const [globalReviseInput, setGlobalReviseInput] = useState('');
  const [shotBusy, setShotBusy] = useState({});
  const [partsHistory, setPartsHistory] = useState(saved?.partsHistory || []);
  const [qcReport, setQcReport] = useState(saved?.qcReport || null);
  const [qcLoading, setQcLoading] = useState(false);

  // Helper Copy & Download yang aman untuk iframe/sandbox browser
  const handleCopy = async (text, key) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setCopiedKey(key);
    setSaveToast('Prompt berhasil disalin ke clipboard!');
    setTimeout(() => setCopiedKey(null), 2000);
    setTimeout(() => setSaveToast(''), 2500);
  };

  const handleDownloadText = (text, filename) => {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 500);
      setSaveToast(`Mengunduh ${filename}...`);
      setTimeout(() => setSaveToast(''), 2500);
    } catch {
      setSaveToast('Gagal mengunduh file teks.');
      setTimeout(() => setSaveToast(''), 2500);
    }
  };

  // Auto-save ke localStorage
  useEffect(() => {
    try {
      const payload = { activeStep, setup, brief, assets, handheldMode, parts, charSheet, qcChecks, customPrompts, shotVisuals, aiDirector, storyDev, partsHistory, qcReport };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if (storageWarning) setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [activeStep, setup, brief, assets, handheldMode, parts, charSheet, qcChecks, customPrompts, shotVisuals, aiDirector, storyDev, partsHistory, qcReport]);

  const handleSaveProjectFile = () => {
    try {
      const projectData = {
        version: '2.2',
        savedAt: new Date().toISOString(),
        activeStep, setup, brief, assets, handheldMode, parts, charSheet, qcChecks, customPrompts, shotVisuals, aiDirector, storyDev, partsHistory, qcReport
      };
      const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (brief.title || 'framecraft_project').toLowerCase().replace(/[^a-z0-9]+/g, '_');
      a.download = `${safeName}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setSaveToast('Proyek berhasil disimpan ke file JSON!');
      setTimeout(() => setSaveToast(''), 2500);
    } catch {
      setSaveToast('Gagal menyimpan proyek.');
      setTimeout(() => setSaveToast(''), 2500);
    }
  };

  const handleLoadProjectFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.setup) setSetup(data.setup);
        if (data.brief) setBrief(data.brief);
        if (Array.isArray(data.assets)) setAssets(data.assets);
        if (data.handheldMode) setHandheldMode(data.handheldMode);
        if (Array.isArray(data.parts)) setParts(data.parts);
        if (data.charSheet) setCharSheet(data.charSheet);
        if (data.qcChecks) setQcChecks(data.qcChecks);
        if (data.customPrompts) setCustomPrompts(data.customPrompts);
        if (data.shotVisuals) setShotVisuals(data.shotVisuals);
        if (data.aiDirector) setAiDirector(data.aiDirector);
        if (data.storyDev) setStoryDev(data.storyDev);
        if (Array.isArray(data.partsHistory)) setPartsHistory(data.partsHistory);
        if (data.qcReport) setQcReport(data.qcReport);
        if (data.activeStep) setActiveStep(data.activeStep);
        setSaveToast('Proyek berhasil dimuat!');
        setTimeout(() => setSaveToast(''), 2500);
      } catch {
        setSaveToast('File JSON tidak valid.');
        setTimeout(() => setSaveToast(''), 2500);
      }
    };
    reader.readAsText(file);
  };

  const loadSampleProject = () => {
    setBrief(SAMPLE_PROJECT.brief);
    setAssets(SAMPLE_PROJECT.assets);
    setHandheldMode(SAMPLE_PROJECT.handheldMode);
    setParts(SAMPLE_PROJECT.parts);
    setCustomPrompts({});
    setSaveToast('Contoh Amira — Kelimutu dimuat!');
    setTimeout(() => setSaveToast(''), 2500);
  };

  const countWords = (text) => (text || '').trim().split(/\s+/).filter(Boolean).length;
  const estimateSpeechSeconds = (text) => {
    const words = countWords(text);
    return words === 0 ? 0 : Math.max(0.8, Number((words / 2.4).toFixed(1)));
  };

  const parseDataUrl = (dataUrl) => {
    if (!dataUrl || typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) return null;
    return { mimeType: match[1], data: match[2] };
  };

  const buildImageFilename = (partIdx, shotId, versionNum) => {
    const safeTitle = (brief.title || 'framecraft_project').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    return `${safeTitle}_part${partIdx + 1}_${shotId.toLowerCase()}_v${versionNum}.png`;
  };

  const downloadImage = (dataUrl, filename) => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.click();
  };

  const downloadAllApprovedImages = () => {
    let count = 0;
    parts.forEach((part, pIdx) => {
      part.shots.forEach((shot) => {
        const visual = shotVisuals[shot.id];
        if (visual?.approved && visual?.versions?.length) {
          const activeVer = visual.versions[visual.activeVersionIndex ?? visual.versions.length - 1];
          if (activeVer?.imageUrl) {
            setTimeout(() => {
              downloadImage(activeVer.imageUrl, buildImageFilename(pIdx, shot.id, (visual.activeVersionIndex ?? visual.versions.length - 1) + 1));
            }, count * 250);
            count += 1;
          }
        }
      });
    });
    setSaveToast(count > 0 ? `Mengunduh ${count} gambar yang di-approve...` : 'Belum ada gambar yang di-approve.');
    setTimeout(() => setSaveToast(''), 2500);
  };

  const callGeminiImage = async (partsPayload, aspectRatio) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{ role: 'user', parts: partsPayload }],
      generationConfig: {
        responseModalities: ['IMAGE'],
        imageConfig: { aspectRatio }
      }
    };
    const delays = [1000, 2000, 4000];
    let lastError = null;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText.slice(0, 180)}`);
        }
        const result = await res.json();
        const imgPart = result?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
        if (!imgPart?.inlineData?.data) {
          throw new Error('Respons Gemini tidak berisi gambar.');
        }
        const mime = imgPart.inlineData.mimeType || 'image/png';
        return `data:${mime};base64,${imgPart.inlineData.data}`;
      } catch (err) {
        lastError = err;
        if (attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
        }
      }
    }
    throw lastError || new Error('Gagal menghasilkan gambar.');
  };

  const buildShotImagePrompt = (part, shot, revisionInstruction = '') => {
    const safeAssets = Array.isArray(assets) ? assets : [];
    const roleDescriptions = safeAssets.map((a) => {
      if (a.role === 'MASTER_BODY') {
        return `- ${a.role} (${a.file}): Use strictly for body proportions, height, build, and silhouette ONLY. DO NOT use its background as the scene location.`;
      }
      if (a.role === 'MASTER_FACE') {
        return `- ${a.role} (${a.file}): Primary facial identity anchor. Strictly preserve exact face, eyes, nose, lips, skin tone, and hairline.`;
      }
      return `- ${a.role} (${a.file}): ${a.control}`;
    }).join('\n');

    const basePrompt = `Generate ONE single photorealistic individual frame (NOT a collage, NOT a grid, NOT a character sheet).
Aspect ratio: ${setup.ratio}. Capture style: ${shot.style || setup.style} — natural unretouched iPhone 17 Pro Max candid rear-camera realism.
Visual moment: Depicted as the clean opening START FRAME for ${part.title} — ${shot.id} (${shot.time}).

SHOT PARAMETERS:
- Shot Size: ${shot.shotSize}
- Camera Angle: ${shot.angle}
- Camera Style: ${shot.movement}
- Expression: ${shot.expression}
- Gesture / Posture: ${shot.gesture}
- Action (opening state): ${shot.action}
- Lighting: ${shot.lighting} (match the Location reference lighting and shadow direction closely)
- Color Tone: ${shot.colorTone}

REFERENCE ASSET RULES:
${roleDescriptions || '- Use consistent realistic appearance based on brief.'}

STRICT RULES:
- Single cohesive photograph only. No split screens, no text overlays, no watermarks, no borders.
- Preserve exact character identity, body proportions, outfit, location, lighting, and product/prop details across shots.`;

    if (revisionInstruction && revisionInstruction.trim()) {
      return `REVISION TASK: Edit the attached previous generated image for ${shot.id}.
Requested changes ONLY: ${revisionInstruction.trim()}

KEEP EVERYTHING ELSE IDENTICAL to the previous image and original reference assets: preserve exact facial identity, body proportions (Master Body proportions only, no Master Body background), outfit, location, lighting, color tone, and composition wherever not requested to change.
Output ONE single photorealistic image in ${setup.ratio} aspect ratio with no text, grid, or watermark.`;
    }
    return basePrompt;
  };

  const generateShotVisual = async (part, shot, revisionInstruction = '') => {
    setShotGenStatus((prev) => ({ ...prev, [shot.id]: revisionInstruction ? 'revising' : 'generating' }));
    setShotGenErrors((prev) => ({ ...prev, [shot.id]: '' }));
    try {
      const promptText = buildShotImagePrompt(part, shot, revisionInstruction);
      const partsPayload = [{ text: promptText }];

      const existingVisual = shotVisuals[shot.id];
      if (revisionInstruction && existingVisual?.versions?.length) {
        const activeIdx = existingVisual.activeVersionIndex ?? existingVisual.versions.length - 1;
        const prevImg = parseDataUrl(existingVisual.versions[activeIdx]?.imageUrl);
        if (prevImg) {
          partsPayload.push({ text: 'Previous generated image to revise (primary visual base):' });
          partsPayload.push({ inlineData: prevImg });
        }
      }

      assets.forEach((asset) => {
        const parsed = parseDataUrl(asset.imageUrl);
        if (parsed) {
          partsPayload.push({
            text: asset.role === 'MASTER_BODY'
              ? `Reference [${asset.role}] ${asset.file} — BODY PROPORTIONS ONLY, ignore background:`
              : `Reference [${asset.role}] ${asset.file} — ${asset.control}:`
          });
          partsPayload.push({ inlineData: parsed });
        }
      });

      const imageUrl = await callGeminiImage(partsPayload, setup.ratio);
      const newVersion = {
        id: `v-${Date.now()}`,
        imageUrl,
        prompt: promptText,
        revisionNote: revisionInstruction || 'Initial generation',
        createdAt: new Date().toISOString()
      };

      setShotVisuals((prev) => {
        const prevEntry = prev[shot.id] || { versions: [], approved: false };
        const nextVersions = [...prevEntry.versions, newVersion];
        return {
          ...prev,
          [shot.id]: {
            ...prevEntry,
            versions: nextVersions,
            activeVersionIndex: nextVersions.length - 1,
            approved: false
          }
        };
      });
      if (revisionInstruction) {
        setRevisionInputs((prev) => ({ ...prev, [shot.id]: '' }));
      }
      setShotGenStatus((prev) => ({ ...prev, [shot.id]: 'done' }));
      setSaveToast(`${shot.id} berhasil di-${revisionInstruction ? 'revisi' : 'generate'}!`);
      setTimeout(() => setSaveToast(''), 2500);
    } catch (err) {
      setShotGenStatus((prev) => ({ ...prev, [shot.id]: 'error' }));
      setShotGenErrors((prev) => ({ ...prev, [shot.id]: err?.message || 'Gagal memproses gambar.' }));
    }
  };

  const generateAllShots = async () => {
    if (isGeneratingAll) return;
    setIsGeneratingAll(true);
    try {
      for (const part of parts) {
        for (const shot of part.shots) {
          await generateShotVisual(part, shot, '');
        }
      }
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const toggleApproveShot = (shotId) => {
    setShotVisuals((prev) => {
      const entry = prev[shotId];
      if (!entry || !entry.versions?.length) return prev;
      return {
        ...prev,
        [shotId]: { ...entry, approved: !entry.approved }
      };
    });
  };

  const updateAsset = (index, field, value) => {
    setAssets((prev) => prev.map((a, i) => (i === index ? { ...a, [field]: value } : a)));
  };

  const addAsset = () => {
    const roleMeta = ASSET_ROLES.find((r) => r.id === newAssetRole) || ASSET_ROLES[0];
    const countSameRole = assets.filter((a) => a.role === roleMeta.id).length + 1;
    setAssets((prev) => [
      ...prev,
      {
        id: `${roleMeta.id}_${String(countSameRole).padStart(2, '0')}`,
        role: roleMeta.id,
        file: `${roleMeta.id.toLowerCase()}_${countSameRole}.png`,
        control: roleMeta.defaultCtrl
      }
    ]);
  };

  const removeAsset = (index) => {
    setAssets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAssetImageUpload = (index, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setAssets((prev) =>
        prev.map((a, i) =>
          i === index ? { ...a, imageUrl: e.target.result, file: file.name || a.file } : a
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const addPart = () => {
    const partIndex = parts.length;
    const startSec = partIndex * 10;
    const endSec = startSec + 10;
    const formatTime = (sec) => {
      const m = Math.floor(sec / 60);
      const s = String(sec % 60).padStart(2, '0');
      return `${m}:${s}`;
    };
    const totalShots = parts.reduce((acc, p) => acc + p.shots.length, 0) + 1;
    setParts([
      ...parts,
      {
        id: `part-${Date.now()}`,
        title: `Part ${partIndex + 1} — Lanjutan`,
        timeRange: `${formatTime(startSec)}–${formatTime(endSec)}`,
        shots: [
          {
            id: `SHOT_${String(totalShots).padStart(2, '0')}`,
            time: `${formatTime(startSec)}–${formatTime(endSec)}`,
            durationSec: 10,
            shotSize: 'Medium Shot (MS)',
            angle: 'Eye-level (Friend POV)',
            movement: 'Handheld Irregular Sway (UGC)',
            style: 'UGC Natural / Raw iPhone',
            expression: 'Neutral Relaxed',
            gesture: 'Relaxed idle posture',
            lighting: 'Follow Location Reference (Natural)',
            colorTone: 'Neutral WB (True-to-Reference)',
            transition: 'Continuous Take (No Cut)',
            action: 'Continuing smoothly from the previous part end state, subject performs the next natural action beat.',
            dialogue: '',
            ambience: 'Natural ambient sound matching the location.',
            sfx: '',
            endState: 'Calm resting pose looking at camera'
          }
        ]
      }
    ]);
  };

  const updatePart = (partIdx, field, value) => {
    setParts((prev) => prev.map((p, i) => (i === partIdx ? { ...p, [field]: value } : p)));
  };

  const removePart = (partIdx) => {
    if (parts.length <= 1) return;
    setParts((prev) => prev.filter((_, i) => i !== partIdx));
  };

  const addShot = (partIdx) => {
    const totalShots = parts.reduce((acc, p) => acc + p.shots.length, 0) + 1;
    setParts((prev) =>
      prev.map((p, i) => {
        if (i !== partIdx) return p;
        return {
          ...p,
          shots: [
            ...p.shots,
            {
              id: `SHOT_${String(totalShots).padStart(2, '0')}`,
              time: '0:00–0:03',
              durationSec: 3,
              shotSize: 'Medium Shot (MS)',
              angle: 'Eye-level (Friend POV)',
              movement: 'Handheld Irregular Sway (UGC)',
              style: 'UGC Natural / Raw iPhone',
              expression: 'Neutral Relaxed',
              gesture: 'Holding object calmly',
              lighting: 'Follow Location Reference (Natural)',
              colorTone: 'Neutral WB (True-to-Reference)',
              transition: 'Hard Cut',
              action: 'Natural action beat describing preparation, contact, and settle.',
              dialogue: '',
              ambience: 'Natural ambient sound.',
              sfx: '',
              endState: 'Ready for handoff to next part'
            }
          ]
        };
      })
    );
  };

  const updateShot = (partIdx, shotIdx, field, value) => {
    const visualFields = ['shotSize', 'angle', 'movement', 'style', 'expression', 'gesture', 'lighting', 'colorTone', 'action', 'subjectPositioning', 'visualComposition', 'startState', 'endState'];
    let targetShotId = null;
    setParts((prev) =>
      prev.map((p, i) => {
        if (i !== partIdx) return p;
        return {
          ...p,
          shots: p.shots.map((s, j) => {
            if (j !== shotIdx) return s;
            targetShotId = s.id;
            return { ...s, [field]: value };
          })
        };
      })
    );
    if (visualFields.includes(field) && targetShotId) {
      setShotVisuals((prev) => {
        if (!prev[targetShotId]?.versions?.length) return prev;
        return {
          ...prev,
          [targetShotId]: { ...prev[targetShotId], needsUpdate: true }
        };
      });
    }
  };

  // --- AI AUTO DIRECTOR HELPERS (Gemini gemini-3-flash-preview) ---
  const callGeminiJson = async (systemPrompt, userPrompt, responseSchema = null) => {
    const apiKey = '';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{ parts: [{ text: userPrompt }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
      generationConfig: {
        responseMimeType: 'application/json',
        ...(responseSchema ? { responseSchema } : {})
      }
    };
    const delays = [1000, 2000, 4000];
    let lastError = null;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText.slice(0, 220)}`);
        }
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) throw new Error('Respons Gemini kosong atau tidak valid.');
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        return JSON.parse(cleaned);
      } catch (err) {
        lastError = err;
        if (attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
        }
      }
    }
    throw lastError || new Error('Gagal menghubungi layanan AI Gemini.');
  };

  const pushPartsHistory = (label) => {
    setPartsHistory((prev) => [{ id: `hist-${Date.now()}`, label, parts: JSON.parse(JSON.stringify(parts)), createdAt: new Date().toISOString() }, ...prev].slice(0, 10));
  };

  const handleUndoParts = () => {
    if (!partsHistory.length) return;
    const [latest, ...rest] = partsHistory;
    setParts(latest.parts);
    setPartsHistory(rest);
    setSaveToast(`Berhasil mengembalikan versi: ${latest.label}`);
    setTimeout(() => setSaveToast(''), 2500);
  };

  const buildAssetSummary = () => {
    return (assets || []).map((a) => {
      const rule = a.role === 'MASTER_BODY' ? ' [BODY PROPORTIONS ONLY — NEVER use background as location]' :
        a.role === 'MASTER_FACE' ? ' [PRIMARY FACE IDENTITY ANCHOR]' : '';
      return `- ${a.id} (${a.role}) file=${a.file}${rule}: ${a.control}`;
    }).join('\n') || '- Tidak ada aset referensi yang diunggah.';
  };

  const handleAiGenerateStoryboard = async () => {
    if (!aiDirector.premise.trim() && !brief.coreMessage.trim()) {
      setAiError('Isi Premis / Ide Utama konten terlebih dahulu sebelum menjalankan AI Auto Director.');
      return;
    }
    setAiLoading(true);
    setAiError('');
    setAiStatusText('Menganalisis premis, aset referensi & menyusun storyboard...');
    try {
      const systemPrompt = `You are "AI Auto Director", a senior video director, scriptwriter, and visual continuity supervisor for AI video production (${setup.engine}).
Always return strictly valid JSON matching the requested schema.
Rules:
1. Adapt story structure to the content style (${setup.style}), target audience, and platform ratio (${setup.ratio}).
2. For factual/educational/history/health/survival content, never invent fake facts; flag unverified claims inside "factCheckNotes".
3. Strictly enforce continuity: MASTER_FACE = identity/face only; MASTER_BODY = body proportions only (NEVER use its background as location); LOCATION = layout/lighting/environment; OUTFIT/PRODUCT/PROPS = exact visual match.
4. Vary camera framing and movement intelligently across shots (do not repeat identical framing monotonously).
5. Set lipSyncEnabled=true ONLY when native spoken dialogue is needed for that shot, and ensure dialogue fits comfortably within durationSec (~2.4 words/sec). For B-roll without dialogue, set lipSyncEnabled=false and exact dialogue="" (put external VO in externalVo if needed).
6. Use the exact preset strings when applicable, or a concise custom English phrase otherwise.`;

      const userPrompt = `PRODUCTION SETUP:
- Engine: ${setup.engine}
- Ratio: ${setup.ratio}
- Global Audio: ${setup.audio}
- Content Style: ${setup.style}
- Handheld Profile: ${handheldMode}

BRIEF:
- Title: ${brief.title || '(auto generate)'}
- Core Message: ${brief.coreMessage || aiDirector.premise}
- Hook: ${brief.hook || '(auto generate)'}
- Constraints: ${brief.constraints || '-'}

AI AUTO DIRECTOR INPUT:
- Premise: ${aiDirector.premise || brief.coreMessage}
- Goal: ${aiDirector.goal || 'Engagement & Storytelling'}
- Target Audience: ${aiDirector.audience || 'General Indonesian social media viewers'}
- Extra Direction: ${aiDirector.extraDirection || '-'}
- Part Count: ${aiDirector.partCount}
- Duration per Part (sec): ${aiDirector.durationPerPart}
- Shots per Part: ${aiDirector.shotsPerPart}

REFERENCE ASSETS:
${buildAssetSummary()}

Return JSON with this exact structure:
{
  "storyDevelopment": {
    "concept": "string",
    "openingHook": "string",
    "patternInterrupt": "string",
    "problemCuriosityGap": "string",
    "storyProgression": "string",
    "visualStorytelling": "string",
    "payoff": "string",
    "cta": "string",
    "factCheckNotes": "string"
  },
  "parts": [
    {
      "id": "part-1",
      "title": "Part 1 — ...",
      "timeRange": "0:00–0:10",
      "shots": [
        {
          "id": "SHOT_01",
          "title": "Short shot title",
          "objective": "Narrative/visual objective",
          "time": "0:00–0:03",
          "durationSec": 3,
          "shotSize": "Medium Shot (MS)",
          "angle": "Eye-level (Friend POV)",
          "cameraOwnership": "Friend POV",
          "movement": "Handheld Irregular Sway (UGC)",
          "captureStyle": "iPhone 17 Pro Max candid rear camera",
          "style": "UGC Natural / Raw iPhone",
          "subjectPositioning": "string",
          "visualComposition": "string",
          "action": "Detailed physical action description",
          "expression": "Warm Genuine Smile",
          "gesture": "Holding object calmly",
          "characterInteraction": "string",
          "objectInteraction": "string",
          "lighting": "Follow Location Reference (Natural)",
          "colorTone": "Neutral WB (True-to-Reference)",
          "transition": "Continuous Take (No Cut)",
          "startState": "Opening state",
          "endState": "Calm resting pose looking at camera",
          "lipSyncEnabled": false,
          "dialogue": "",
          "externalVo": "",
          "voiceDelivery": "Natural conversational Indonesian",
          "ambience": "string",
          "sfx": "string",
          "continuityInstructions": "string",
          "assetIds": ["MASTER_FACE_01", "LOCATION_01"]
        }
      ]
    }
  ]
}`;

      const result = await callGeminiJson(systemPrompt, userPrompt);
      if (!result || !Array.isArray(result.parts) || !result.parts.length) {
        throw new Error('AI tidak mengembalikan struktur parts yang valid.');
      }

      pushPartsHistory('Sebelum AI Generate Storyboard');
      if (result.storyDevelopment) setStoryDev(result.storyDevelopment);

      const mergedParts = result.parts.map((newPart, pIdx) => {
        const prevPart = parts[pIdx];
        return {
          ...newPart,
          id: newPart.id || `part-${pIdx + 1}-${Date.now()}`,
          shots: (newPart.shots || []).map((newShot, sIdx) => {
            const prevShot = prevPart?.shots?.[sIdx];
            if (prevShot?.locked) return prevShot;
            return {
              ...newShot,
              id: newShot.id || `SHOT_${String(pIdx * aiDirector.shotsPerPart + sIdx + 1).padStart(2, '0')}`,
              durationSec: Number(newShot.durationSec) || 3,
              lipSyncEnabled: Boolean(newShot.lipSyncEnabled),
              dialogue: newShot.dialogue || '',
              externalVo: newShot.externalVo || '',
              locked: false,
              approved: false
            };
          })
        };
      });

      setParts(mergedParts);
      setSaveToast('AI Auto Director selesai menyusun storyboard!');
      setTimeout(() => setSaveToast(''), 3000);
    } catch (err) {
      setAiError(err?.message || 'Gagal menjalankan AI Auto Director.');
    } finally {
      setAiLoading(false);
      setAiStatusText('');
    }
  };

  const handleAiReviseShot = async (partIdx, shotIdx, mode = 'custom') => {
    const part = parts[partIdx];
    const shot = part?.shots?.[shotIdx];
    if (!shot) return;
    if (shot.locked) {
      setSaveToast(`${shot.id} sedang terkunci (Lock). Buka kunci dulu untuk revisi AI.`);
      setTimeout(() => setSaveToast(''), 2500);
      return;
    }

    const modeInstructions = {
      custom: aiReviseInputs[shot.id] || 'Optimize this shot for stronger visual storytelling while keeping continuity.',
      dialogue: 'Revise ONLY the dialogue and voiceDelivery to be natural, punchy, and strictly fit inside durationSec. Do not change visual parameters.',
      camera: 'Optimize ONLY shotSize, angle, movement, cameraOwnership, and visualComposition for better retention and candid realism.',
      action: 'Optimize ONLY action, expression, gesture, characterInteraction, objectInteraction, startState, and endState to avoid AI glitches.',
      lighting: 'Optimize ONLY lighting and colorTone to strictly match the Location Reference with neutral white balance.',
      regenerate: 'Regenerate a fresh, improved plan for this shot while keeping continuity with neighboring shots and reference assets.'
    };

    const instruction = modeInstructions[mode] || modeInstructions.custom;
    setShotBusy((prev) => ({ ...prev, [shot.id]: mode }));
    setAiError('');
    try {
      const systemPrompt = `You are AI Auto Director performing a targeted shot revision. Return strictly ONE JSON object representing the updated shot. Only modify what the instruction requests and keep all other fields unchanged unless necessary for continuity.`;
      const userPrompt = `INSTRUCTION (${mode}): ${instruction}
CURRENT SHOT: ${JSON.stringify(shot)}
PART CONTEXT: ${part.title} (${part.timeRange})
GLOBAL STYLE: ${setup.style} | RATIO: ${setup.ratio} | ENGINE: ${setup.engine}
ASSETS:
${buildAssetSummary()}
Return ONLY the updated shot JSON object with all existing keys preserved.`;

      const updated = await callGeminiJson(systemPrompt, userPrompt);
      if (!updated || typeof updated !== 'object') throw new Error('Respons revisi shot tidak valid.');
      pushPartsHistory(`Sebelum AI ${mode} ${shot.id}`);

      setParts((prev) => prev.map((p, i) => i !== partIdx ? p : {
        ...p,
        shots: p.shots.map((s, j) => j !== shotIdx ? s : { ...s, ...updated, id: s.id, locked: s.locked })
      }));

      if (mode !== 'dialogue') {
        setShotVisuals((prev) => prev[shot.id]?.versions?.length ? {
          ...prev,
          [shot.id]: { ...prev[shot.id], needsUpdate: true }
        } : prev);
      }
      if (mode === 'custom') setAiReviseInputs((prev) => ({ ...prev, [shot.id]: '' }));
      setSaveToast(`${shot.id} berhasil diperbarui AI (${mode})!`);
      setTimeout(() => setSaveToast(''), 2500);
    } catch (err) {
      setAiError(`Gagal revisi ${shot.id}: ${err?.message || 'Error AI'}`);
    } finally {
      setShotBusy((prev) => ({ ...prev, [shot.id]: null }));
    }
  };

  const handleAiReviseAll = async () => {
    if (!globalReviseInput.trim()) return;
    setAiLoading(true);
    setAiError('');
    setAiStatusText('Menerapkan revisi global AI (shot terkunci tidak akan diubah)...');
    try {
      const systemPrompt = `You are AI Auto Director applying a global revision to a video storyboard. Return strictly JSON {"parts": [...]}. NEVER modify any shot where locked === true.`;
      const userPrompt = `GLOBAL REVISION INSTRUCTION: ${globalReviseInput}
CURRENT PARTS: ${JSON.stringify(parts)}
ASSETS:\n${buildAssetSummary()}`;
      const result = await callGeminiJson(systemPrompt, userPrompt);
      if (!Array.isArray(result?.parts)) throw new Error('Respons revisi global tidak valid.');
      pushPartsHistory('Sebelum AI Revise All');

      setParts((prev) => prev.map((oldPart, pIdx) => {
        const newPart = result.parts[pIdx];
        if (!newPart) return oldPart;
        return {
          ...oldPart,
          ...newPart,
          shots: oldPart.shots.map((oldShot, sIdx) => {
            if (oldShot.locked) return oldShot;
            const ns = newPart.shots?.[sIdx];
            return ns ? { ...oldShot, ...ns, id: oldShot.id, locked: false } : oldShot;
          })
        };
      }));
      setGlobalReviseInput('');
      setSaveToast('Revisi global AI selesai diterapkan!');
      setTimeout(() => setSaveToast(''), 2500);
    } catch (err) {
      setAiError(err?.message || 'Gagal menerapkan revisi global AI.');
    } finally {
      setAiLoading(false);
      setAiStatusText('');
    }
  };

  const handleAiReviewStoryboard = async () => {
    setQcLoading(true);
    setAiError('');
    try {
      const systemPrompt = `You are a senior AI Video QC Supervisor. Audit the storyboard thoroughly and return strictly JSON:
{
  "overallScore": 85,
  "summary": "string",
  "checks": [
    { "category": "Hook & Curiosity Gap", "status": "pass|warn|fail", "finding": "string", "suggestion": "string", "targetShotId": "SHOT_01" }
  ]
}
Audit: Hook strength, curiosity gap, story flow, shot relevance, visual variety, dialogue duration vs shot duration, total duration, character & location continuity, lighting consistency, parameter conflicts, AI glitch risk, factual accuracy risk, and compatibility with ${setup.engine}.`;
      const userPrompt = `SETUP: ${JSON.stringify(setup)}
BRIEF: ${JSON.stringify(brief)}
ASSETS:\n${buildAssetSummary()}
PARTS:\n${JSON.stringify(parts)}`;
      const report = await callGeminiJson(systemPrompt, userPrompt);
      setQcReport(report);
      setSaveToast('AI Review Storyboard selesai!');
      setTimeout(() => setSaveToast(''), 2500);
    } catch (err) {
      setAiError(err?.message || 'Gagal melakukan AI Review Storyboard.');
    } finally {
      setQcLoading(false);
    }
  };

  const applyQcSuggestion = (check) => {
    if (!check?.targetShotId) return;
    parts.forEach((p, pIdx) => {
      p.shots.forEach((s, sIdx) => {
        if (s.id === check.targetShotId) {
          setAiReviseInputs((prev) => ({ ...prev, [s.id]: check.suggestion }));
          handleAiReviseShot(pIdx, sIdx, 'custom');
        }
      });
    });
  };

  const removeShot = (partIdx, shotIdx) => {
    setParts((prev) =>
      prev.map((p, i) => {
        if (i !== partIdx || p.shots.length <= 1) return p;
        return { ...p, shots: p.shots.filter((_, j) => j !== shotIdx) };
      })
    );
  };

  const generatePartPrompt = (part, partIdx) => {
    const safePart = part || { title: `Part ${partIdx + 1}`, timeRange: '0:00–0:10', shots: [] };
    const safeShots = Array.isArray(safePart.shots) ? safePart.shots : [];
    const safeAssets = Array.isArray(assets) ? assets : [];

    const ratioMeta = RATIO_OPTIONS.find(r => r.id === setup.ratio) || RATIO_OPTIONS[0];
    const cameraMeta = HANDHELD_PROFILES.find(h => h.id === handheldMode) || HANDHELD_PROFILES[0];

    const masterFaces = safeAssets.filter(a => a.role === 'MASTER_FACE');
    const masterBodies = safeAssets.filter(a => a.role === 'MASTER_BODY');
    const charSheets = safeAssets.filter(a => a.role === 'CHAR_SHEET');
    const outfits = safeAssets.filter(a => a.role === 'OUTFIT');
    const locations = safeAssets.filter(a => a.role === 'LOCATION');
    const products = safeAssets.filter(a => a.role === 'PRODUCT');
    const propsList = safeAssets.filter(a => a.role === 'PROPS');
    const startFrames = safeAssets.filter(a => a.role === 'START_FRAME');
    const endFrames = safeAssets.filter(a => a.role === 'END_FRAME');

    const totalShotSec = safeShots.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0);
    const durationHeader = totalShotSec > 0 ? `${totalShotSec}s total` : safePart.timeRange;

    const priorityRoleOrder = ['MASTER_FACE', 'MASTER_BODY', 'CHAR_SHEET', 'OUTFIT', 'LOCATION', 'PRODUCT', 'PROPS', 'START_FRAME', 'END_FRAME'];
    const sortedAssets = [...safeAssets].sort((a, b) => priorityRoleOrder.indexOf(a.role) - priorityRoleOrder.indexOf(b.role));
    const approvedStartShots = safeShots.filter(s => shotVisuals[s.id]?.approved);

    const priorityRefLines = sortedAssets.map(a => {
      const cleanTag = `@${a.id.replace(/^@+/, '')}`;
      const note = a.role === 'MASTER_BODY' ? ' [BODY PROPORTIONS ONLY — DO NOT USE ITS BACKGROUND]' :
        a.role === 'MASTER_FACE' ? ' [PRIMARY FACIAL IDENTITY ANCHOR]' : '';
      return `- ${cleanTag} [${a.role}] -> ${a.file}${note}: ${a.control}`;
    });

    approvedStartShots.forEach(s => {
      const verNum = (shotVisuals[s.id].activeVersionIndex ?? shotVisuals[s.id].versions.length - 1) + 1;
      priorityRefLines.push(`- @START_FRAME_${s.id} [START_FRAME] -> approved_${s.id.toLowerCase()}_v${verNum}.png: Primary visual start frame for ${s.id}.`);
    });

    const priorityDeclarationBlock = priorityRefLines.length
      ? `${priorityRefLines.join('\n')}\n(Declare all @references ONCE above. Do not repeat @ mentions inside individual shots below.)`
      : '- No external references mapped yet.';

    const identityLines = [];
    if (masterFaces.length) identityLines.push(`Master Face Anchor: ${masterFaces.map(c => `${c.file} (${c.control})`).join('; ')}. Strictly preserve exact facial geometry, eyes, nose, lips, hairline, and skin tone.`);
    if (masterBodies.length) identityLines.push(`Master Body Proportions ONLY: ${masterBodies.map(b => `${b.file} (${b.control})`).join('; ')}. Do NOT inherit or use the background from the Master Body image as the scene location.`);
    if (charSheets.length) identityLines.push(`Character Sheet Continuity: ${charSheets.map(cs => `${cs.file} (${cs.control})`).join('; ')}.`);
    if (outfits.length) identityLines.push(`Outfit Lock: ${outfits.map(o => `${o.file} (${o.control})`).join('; ')}.`);

    const sceneLines = safeShots.map(s => {
      const tech = [s.shotSize, s.angle, s.movement, s.style].filter(Boolean).join(' | ');
      const perf = [
        s.expression ? `Expression: ${s.expression}` : '',
        s.gesture ? `Gesture: ${s.gesture}` : ''
      ].filter(Boolean).join(', ');
      const trans = s.transition ? ` -> Transition: ${s.transition}` : '';
      const hasLipSync = s.lipSyncEnabled !== undefined ? !!s.lipSyncEnabled : Boolean(s.dialogue && s.dialogue.trim());
      const dlg = hasLipSync && s.dialogue && s.dialogue.trim()
        ? `\n  Dialogue (exact, Lip Sync ON): "${s.dialogue.trim()}"`
        : '';
      const cleanAction = (s.action || '').replace(/@([A-Za-z0-9_]+)/g, '$1');
      return `- ${s.time}${s.durationSec ? ` (${s.durationSec}s)` : ''} [${s.id}] ${tech}\n  Action: ${cleanAction}${perf ? ` (${perf})` : ''}${dlg}${trans}`;
    }).join('\n');

    const ambienceSet = [...new Set(safeShots.map(s => (s.ambience || '').trim()).filter(Boolean))];
    const sfxSet = [...new Set(safeShots.map(s => (s.sfx || '').trim()).filter(Boolean))];
    const hasAnyLipSync = safeShots.some(s => (s.lipSyncEnabled !== undefined ? !!s.lipSyncEnabled : Boolean(s.dialogue && s.dialogue.trim())) && s.dialogue && s.dialogue.trim());
    const lastShot = safeShots[safeShots.length - 1];
    const audioRuleBlock = hasAnyLipSync
      ? 'LIP SYNC: Speak only the exact provided dialogue with natural pronunciation, accurate mouth synchronization, and realistic facial expressions. Maintain natural environmental ambience. Do not add extra words or dialogue.'
      : 'AMBIENT ONLY: No dialogue, no narration, no vocalization, and no speaking-like mouth movements. Natural breathing and environmental ambience only. Include specified SFX if applicable.';

    const lightingSet = [...new Set(safeShots.map(s => (s.lighting || '').trim()).filter(Boolean))];
    const colorToneSet = [...new Set(safeShots.map(s => (s.colorTone || '').trim()).filter(Boolean))];
    const lightingBlock = [
      lightingSet.length ? `Lighting: ${lightingSet.join('; ')}. Follow the primary Location reference lighting direction and shadow consistency.` : 'Lighting: Follow Location Reference (Natural). Single consistent dominant light direction with crisp natural shadows.',
      colorToneSet.length ? `Color Tone: ${colorToneSet.join('; ')}.` : 'Color Tone: Neutral white balance, clean whites and grays, true-to-reference skin tone with no unwanted yellow/amber cast.'
    ].join('\n');

    return `[PRIORITY REFERENCE DECLARATION]
${priorityDeclarationBlock}

[SHOT / GOAL]
${safePart.title} (${durationHeader}, ${ratioMeta.short}). ${brief.coreMessage || 'Deliver an authentic, physically grounded video clip matching the approved shot specification.'}

[CONTENT STYLE / VISUAL GRAMMAR]
${setup.style}. Raw, believable capture matching the selected production profile and smartphone aesthetic.

[IDENTITY & OUTFIT LOCK]
${identityLines.length ? identityLines.join('\n') : 'Preserve consistent character identity, face, and wardrobe throughout the entire clip.'}

[LOCATION, PRODUCT & PROPS LOCK]
${locations.length ? `Location Geography & Background: ${locations.map(l => `${l.file} (${l.control})`).join('; ')}.` : 'Maintain consistent realistic environment throughout.'}
${products.length ? `Product Lock: ${products.map(p => `${p.file} (${p.control})`).join('; ')}.` : ''}${propsList.length ? `\nProps Lock: ${propsList.map(p => `${p.file} (${p.control})`).join('; ')}.` : ''}${startFrames.length ? `\nStart Frame Lock: ${startFrames.map(sf => sf.file).join(', ')}.` : ''}${endFrames.length ? `\nEnd Frame Lock: ${endFrames.map(ef => ef.file).join(', ')}.` : ''}

[AUDIO]
Global setup: ${setup.audio} (Per-shot Lip Sync setting takes priority).
- ${audioRuleBlock}
- Ambience: ${ambienceSet.length ? ambienceSet.join(' ') : 'Natural environment ambience matching the location.'}
- SFX: ${sfxSet.length ? sfxSet.join(' ') : 'Subtle realistic SFX matching on-screen actions.'}

[CONTINUITY]
${partIdx > 0 ? `Start state: Inherit exact pose, lighting, and prop placement from the end of Part ${partIdx}. ` : ''}End state: ${lastShot?.endState || 'Calm resting pose ready for clean cut or next part.'}${brief.constraints ? ` Constraints: ${brief.constraints}` : ''}

[PHYSICAL REALISM / ANTI-GLITCH]
No face morphing, no body proportion drift, extra fingers, hand-object fusion, logo distortion, floating props, or background flicker.

[ENGINE NOTES]
${setup.engine} | Target: ${durationHeader} | Ratio: ${ratioMeta.short}`;
  };

  const allPromptsText = useMemo(() => {
    return parts.map((p, idx) => {
      const text = customPrompts[p.id] !== undefined ? customPrompts[p.id] : generatePartPrompt(p, idx);
      return `===== ${p.title.toUpperCase()} =====\n\n${text}`;
    }).join('\n\n\n');
  }, [parts, setup, brief, assets, handheldMode, customPrompts, shotVisuals]);

  const charSheetPrompt = useMemo(() => {
    return `3x3 grid Character Reference Sheet, 3:4 aspect ratio, pure seamless white studio background (#FFFFFF).
Subject: ${charSheet.name || 'Original Character'} (${charSheet.gender}, approx. ${charSheet.height}cm / ${charSheet.weight}kg).
Hair: ${charSheet.hair}.
Wardrobe: ${charSheet.wardrobe}.
Style & Lighting: Clean photorealistic studio reference photography, single hard neutral daylight key light, crisp soft-edge contact shadows, neutral white balance, true-to-reference natural skin texture, zero beauty filter.
Panels:
Row 1: Full-body Front, Full-body 3/4 Angle, Full-body Side Profile.
Row 2: Full-body Back View, Medium Close-Up Front (neutral relaxed), Medium Close-Up Front (warm natural smile).
Row 3: Close-Up 3/4 Face, Close-Up Side Profile Face, Detail Shot (wardrobe/texture).
Notes: ${charSheet.notes}`;
  }, [charSheet]);

  const activeIssue = TROUBLESHOOTING_ISSUES.find(i => i.id === selectedIssue) || TROUBLESHOOTING_ISSUES[0];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full lg:w-72 bg-[#0F1422] border-b lg:border-b-0 lg:border-r border-slate-800/80 p-5 flex flex-col gap-5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">FrameCraft Studio</h1>
            <p className="text-[11px] text-cyan-400 font-medium">AI Video Production Suite</p>
          </div>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            const active = activeStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => setActiveStep(step.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-amber-500/20 to-cyan-500/10 border border-amber-500/40 text-white'
                    : 'hover:bg-slate-800/60 border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${active ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{step.title}</div>
                  <div className="text-[10px] text-slate-400 truncate hidden lg:block">{step.desc}</div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 pt-3 border-t border-slate-800/80">
          <button
            onClick={loadSampleProject}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-300 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Muat Contoh (Amira — Kelimutu)
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleSaveProjectFile}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 transition cursor-pointer"
              title="Simpan seluruh proyek & gambar ke file JSON"
            >
              <Save className="w-3.5 h-3.5" />
              Save JSON
            </button>
            <label className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 transition cursor-pointer" title="Muat file proyek JSON">
              <FolderOpen className="w-3.5 h-3.5" />
              Load JSON
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLoadProjectFile(file);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
          {storageWarning && (
            <div className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2">
              Kuota penyimpanan browser hampir penuh. Gunakan tombol Save JSON untuk mencadangkan proyek.
            </div>
          )}
          {saveToast && (
            <div className="text-[11px] text-center text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg py-1.5 px-2">
              {saveToast}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Step 1: Setup Produksi */}
          {activeStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Tahap 1 — Setup Produksi</h2>
                <p className="text-sm text-slate-400 mt-1">Kunci engine, durasi, rasio, audio, dan profil style konten sebelum menyusun brief.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3">
                  <h3 className="text-sm font-bold text-amber-300">1. Engine Video AI</h3>
                  <div className="space-y-2">
                    {ENGINE_OPTIONS.map((opt) => (
                      <label key={opt} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer">
                        <input type="radio" checked={setup.engine === opt} onChange={() => setSetup({ ...setup, engine: opt })} className="accent-amber-500" />
                        <span className="text-xs text-slate-200">{opt}</span>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3">
                  <h3 className="text-sm font-bold text-cyan-300">2. Durasi Target</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {DURATION_OPTIONS.map((opt) => (
                      <label key={opt} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer">
                        <input type="radio" checked={setup.duration === opt} onChange={() => setSetup({ ...setup, duration: opt })} className="accent-cyan-500" />
                        <span className="text-xs text-slate-200">{opt}</span>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3">
                  <h3 className="text-sm font-bold text-amber-300">3. Rasio Video</h3>
                  <div className="space-y-2">
                    {RATIO_OPTIONS.map((opt) => (
                      <label key={opt.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer">
                        <input type="radio" checked={setup.ratio === opt.id} onChange={() => setSetup({ ...setup, ratio: opt.id })} className="accent-amber-500" />
                        <span className="text-xs text-slate-200">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3">
                  <h3 className="text-sm font-bold text-cyan-300">4. Audio</h3>
                  <div className="space-y-2">
                    {AUDIO_OPTIONS.map((opt) => (
                      <label key={opt} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer">
                        <input type="radio" checked={setup.audio === opt} onChange={() => setSetup({ ...setup, audio: opt })} className="accent-cyan-500" />
                        <span className="text-xs text-slate-200">{opt}</span>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3 md:col-span-2">
                  <h3 className="text-sm font-bold text-amber-300">5. Style Konten Dominan</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {STYLE_OPTIONS.map((opt) => (
                      <label key={opt} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer">
                        <input type="radio" checked={setup.style === opt} onChange={() => setSetup({ ...setup, style: opt })} className="accent-amber-500" />
                        <span className="text-xs text-slate-200">{opt}</span>
                      </label>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* Step 2: Brief & Aset (Master Face & Master Body Terpisah) */}
          {activeStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Tahap 2 — Brief & Peta Aset Referensi</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Pisahkan <span className="text-amber-300 font-semibold">MASTER_FACE</span> dan <span className="text-cyan-300 font-semibold">MASTER_BODY</span>. Background dari Master Body tidak akan pernah dijadikan lokasi.
                </p>
              </div>

              <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Judul Proyek</label>
                  <input type="text" value={brief.title} onChange={(e) => setBrief({ ...brief, title: e.target.value })} placeholder="Contoh: Amira — Puncak Kelimutu" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white focus:outline-none focus:border-amber-500" />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Hook Pembuka</label>
                  <input type="text" value={brief.hook} onChange={(e) => setBrief({ ...brief, hook: e.target.value })} placeholder="Momen 3 detik pertama yang menarik perhatian" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white focus:outline-none focus:border-cyan-500" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Pesan Utama / Cerita Singkat</label>
                  <textarea rows={2} value={brief.coreMessage} onChange={(e) => setBrief({ ...brief, coreMessage: e.target.value })} placeholder="Jelaskan siapa, di mana, dan alur utama video..." className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white focus:outline-none focus:border-amber-500 resize-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">Batasan / Constraints (Opsional)</label>
                  <input type="text" value={brief.constraints} onChange={(e) => setBrief({ ...brief, constraints: e.target.value })} placeholder="Contoh: Tanpa alas kaki, label produk harus selalu menghadap kamera..." className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500" />
                </div>
              </section>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-bold text-white">Peta Aset & Lock ({assets.length})</h3>
                <div className="flex items-center gap-2">
                  <select value={newAssetRole} onChange={(e) => setNewAssetRole(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500">
                    {ASSET_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                  <button onClick={addAsset} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer">
                    <Plus className="w-4 h-4" /> Tambah Aset
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assets.map((asset, idx) => (
                  <div key={`${asset.id}-${idx}`} className="p-4 rounded-2xl bg-[#111726] border border-slate-800/80 flex gap-4">
                    <div className="w-24 h-24 rounded-xl bg-slate-950 border border-slate-800 shrink-0 overflow-hidden relative group flex items-center justify-center">
                      {asset.imageUrl ? (
                        <>
                          <img src={asset.imageUrl} alt={asset.id} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setLightboxAsset(asset)} className="p-1.5 rounded-lg bg-slate-800 text-white hover:bg-cyan-500 hover:text-slate-950 cursor-pointer" title="Perbesar">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </button>
                            <button type="button" onClick={() => updateAsset(idx, 'imageUrl', '')} className="p-1.5 rounded-lg bg-slate-800 text-rose-400 hover:bg-rose-500 hover:text-white cursor-pointer" title="Hapus Gambar">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center gap-1 cursor-pointer text-slate-500 hover:text-cyan-400 transition">
                          <Upload className="w-5 h-5" />
                          <span className="text-[10px] font-medium">Upload</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAssetImageUpload(idx, e.target.files?.[0])} />
                        </label>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${
                          asset.role === 'MASTER_FACE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          asset.role === 'MASTER_BODY' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                          'bg-slate-800 text-slate-300'
                        }`}>
                          {asset.role}
                        </span>
                        <button type="button" onClick={() => removeAsset(idx)} className="text-slate-500 hover:text-rose-400 cursor-pointer" title="Hapus Aset">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="text" value={asset.id} onChange={(e) => updateAsset(idx, 'id', e.target.value)} className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-200" placeholder="ID Aset" />
                        <input type="text" value={asset.file} onChange={(e) => updateAsset(idx, 'file', e.target.value)} className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300" placeholder="nama_file.png" />
                      </div>
                      <select value={asset.role} onChange={(e) => updateAsset(idx, 'role', e.target.value)} className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200">
                        {ASSET_ROLES.map((r) => (
                          <option key={r.id} value={r.id}>{r.label}</option>
                        ))}
                      </select>
                      <input type="text" value={asset.control} onChange={(e) => updateAsset(idx, 'control', e.target.value)} className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300" placeholder="Aturan lock aset..." />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Master Shot & Storyboard */}
          {activeStep === 3 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Tahap 3 — Master Shot & AI Auto Director</h2>
                  <p className="text-sm text-slate-400 mt-1">Gunakan AI Auto Director untuk menyusun naskah & parameter otomatis, lalu edit manual atau kunci shot sesuai kebutuhan.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {partsHistory.length > 0 && (
                    <button onClick={handleUndoParts} className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-semibold transition cursor-pointer" title="Kembalikan versi storyboard sebelumnya">
                      <Undo2 className="w-4 h-4" /> Undo AI ({partsHistory.length})
                    </button>
                  )}
                  <button onClick={handleAiReviewStoryboard} disabled={qcLoading} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-50 border border-cyan-500/40 text-cyan-200 text-xs font-bold transition cursor-pointer">
                    {qcLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ClipboardCheck className="w-4 h-4" />}
                    AI Review Storyboard
                  </button>
                  <button onClick={addPart} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer">
                    <Plus className="w-4 h-4" /> Tambah Part Baru
                  </button>
                </div>
              </div>

              {/* AI Auto Director Panel */}
              <section className="p-5 rounded-2xl bg-gradient-to-br from-[#131B2E] to-[#0F1624] border border-amber-500/30 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">AI Auto Director — Perencanaan Otomatis (Gemini)</h3>
                      <p className="text-[11px] text-slate-400">Otomatis membaca Setup ({setup.engine}, {setup.ratio}, {setup.style}), Brief, dan {assets.length} Aset Referensi.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="md:col-span-2 lg:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Premis / Ide Utama Konten</label>
                    <input type="text" value={aiDirector.premise} onChange={(e) => setAiDirector({ ...aiDirector, premise: e.target.value })} placeholder="Contoh: Amira menikmati mie hangat di puncak Kelimutu sambil bercerita tentang sejuknya pagi..." className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Tujuan Konten</label>
                    <input type="text" value={aiDirector.goal} onChange={(e) => setAiDirector({ ...aiDirector, goal: e.target.value })} placeholder="Contoh: Soft selling / Edukasi / Entertainment" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Target Audiens (Opsional)</label>
                    <input type="text" value={aiDirector.audience} onChange={(e) => setAiDirector({ ...aiDirector, audience: e.target.value })} placeholder="Contoh: Gen-Z & milenial pecinta traveling" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div className="md:col-span-1 lg:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Arahan Tambahan (Opsional)</label>
                    <input type="text" value={aiDirector.extraDirection} onChange={(e) => setAiDirector({ ...aiDirector, extraDirection: e.target.value })} placeholder="Contoh: Prioritaskan B-roll pemandangan, bahasa santai Jakarta..." className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Jml Part</label>
                      <input type="number" min={1} max={10} value={aiDirector.partCount} onChange={(e) => setAiDirector({ ...aiDirector, partCount: Number(e.target.value) || 1 })} className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-amber-300 font-mono text-center" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Dtk/Part</label>
                      <input type="number" min={4} max={30} value={aiDirector.durationPerPart} onChange={(e) => setAiDirector({ ...aiDirector, durationPerPart: Number(e.target.value) || 10 })} className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-cyan-300 font-mono text-center" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Shot/Part</label>
                      <input type="number" min={1} max={6} value={aiDirector.shotsPerPart} onChange={(e) => setAiDirector({ ...aiDirector, shotsPerPart: Number(e.target.value) || 3 })} className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-amber-300 font-mono text-center" />
                    </div>
                  </div>
                  <div className="md:col-span-2 lg:col-span-2 flex flex-wrap items-end gap-2">
                    <button
                      onClick={handleAiGenerateStoryboard}
                      disabled={aiLoading}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 transition cursor-pointer"
                    >
                      {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      {aiLoading ? (aiStatusText || 'Memproses...') : 'AI Generate Storyboard & Parameters'}
                    </button>
                    <div className="flex-1 min-w-[200px] flex items-center gap-1.5">
                      <input
                        type="text"
                        value={globalReviseInput}
                        onChange={(e) => setGlobalReviseInput(e.target.value)}
                        placeholder="Revisi global AI (mis: buat tempo lebih cepat)..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        onClick={handleAiReviseAll}
                        disabled={aiLoading || !globalReviseInput.trim()}
                        className="px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-500/40 text-cyan-200 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        AI Revise All
                      </button>
                    </div>
                  </div>
                </div>

                {aiError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between gap-2">
                    <span>{aiError}</span>
                    <button onClick={() => setAiError('')} className="text-rose-200 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
                  </div>
                )}

                {storyDev && (
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Konsep & Struktur Cerita (Hasil AI)</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[11px]">
                      <div><span className="text-slate-500 font-semibold">Konsep:</span> <span className="text-slate-200">{storyDev.concept}</span></div>
                      <div><span className="text-slate-500 font-semibold">Hook:</span> <span className="text-cyan-200">{storyDev.openingHook}</span></div>
                      <div><span className="text-slate-500 font-semibold">Pattern Interrupt:</span> <span className="text-slate-200">{storyDev.patternInterrupt}</span></div>
                      <div><span className="text-slate-500 font-semibold">Curiosity Gap:</span> <span className="text-slate-200">{storyDev.problemCuriosityGap}</span></div>
                      <div><span className="text-slate-500 font-semibold">Payoff:</span> <span className="text-emerald-200">{storyDev.payoff}</span></div>
                      {storyDev.cta && <div><span className="text-slate-500 font-semibold">CTA:</span> <span className="text-amber-200">{storyDev.cta}</span></div>}
                    </div>
                    {storyDev.factCheckNotes && (
                      <div className="text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                        Catatan Verifikasi Fakta: {storyDev.factCheckNotes}
                      </div>
                    )}
                  </div>
                )}

                {qcReport && (
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-cyan-300">AI Quality Control Report — Skor: {qcReport.overallScore}/100</div>
                      <button onClick={() => setQcReport(null)} className="text-slate-500 hover:text-slate-300 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <p className="text-[11px] text-slate-300">{qcReport.summary}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {(qcReport.checks || []).map((chk, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-white">{chk.category}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${chk.status === 'pass' ? 'bg-emerald-500/20 text-emerald-300' : chk.status === 'warn' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'}`}>{chk.status}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">{chk.finding}</div>
                          {chk.suggestion && chk.status !== 'pass' && (
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[10px] text-cyan-200 truncate">{chk.suggestion}</span>
                              {chk.targetShotId && (
                                <button onClick={() => applyQcSuggestion(chk)} className="px-2 py-0.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 text-[9px] font-bold shrink-0 cursor-pointer">
                                  Apply Suggestion
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {parts.map((part, pIdx) => (
                <section key={part.id} className="rounded-2xl bg-[#111726] border border-slate-800/80 overflow-hidden">
                  <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input type="text" value={part.title} onChange={(e) => updatePart(pIdx, 'title', e.target.value)} className="bg-transparent text-sm font-bold text-white focus:outline-none border-b border-transparent focus:border-amber-500 flex-1" />
                      <input type="text" value={part.timeRange} onChange={(e) => updatePart(pIdx, 'timeRange', e.target.value)} className="w-24 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-cyan-300 text-center" />
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => addShot(pIdx)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-slate-700 cursor-pointer">
                        <Plus className="w-3.5 h-3.5" /> Tambah Shot
                      </button>
                      {parts.length > 1 && (
                        <button onClick={() => removePart(pIdx)} className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer" title="Hapus Part">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    {part.shots.map((shot, sIdx) => (
                      <div key={shot.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[11px] font-bold">{shot.id}</span>
                            <input
                              type="text"
                              value={shot.time}
                              onChange={(e) => updateShot(pIdx, sIdx, 'time', e.target.value)}
                              className="w-24 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-cyan-300"
                              title="Rentang Waktu (mis. 0:00–0:03)"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={30}
                                value={shot.durationSec || ''}
                                onChange={(e) => updateShot(pIdx, sIdx, 'durationSec', Number(e.target.value))}
                                placeholder="dtk"
                                className="w-14 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-amber-300 text-center"
                                title="Durasi Shot (detik)"
                              />
                              <span className="text-[10px] text-slate-500">detik</span>
                            </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateShot(pIdx, sIdx, 'approved', !shot.approved)}
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${shot.approved ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'}`}
                            >
                              <Check className="w-3 h-3" /> {shot.approved ? 'Approved' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateShot(pIdx, sIdx, 'locked', !shot.locked)}
                              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${shot.locked ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-amber-300 hover:bg-slate-700'}`}
                              title="Kunci shot agar tidak ditimpa AI regeneration"
                            >
                              {shot.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />} {shot.locked ? 'Locked' : 'Lock'}
                            </button>
                            {part.shots.length > 1 && (
                              <button onClick={() => removeShot(pIdx, sIdx)} className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer" title="Hapus Shot">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Per-Shot AI Revision & Optimization Toolbar */}
                        <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg bg-slate-950/70 border border-slate-800/80">
                          <input
                            type="text"
                            value={aiReviseInputs[shot.id] || ''}
                            onChange={(e) => setAiReviseInputs((prev) => ({ ...prev, [shot.id]: e.target.value }))}
                            placeholder="Instruksi AI untuk shot ini..."
                            className="flex-1 min-w-[160px] px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-[10px] text-slate-200 focus:outline-none focus:border-cyan-500"
                          />
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'custom')} className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 text-amber-200 text-[10px] font-semibold cursor-pointer">
                            {shotBusy[shot.id] === 'custom' ? '...' : 'AI Revise Shot'}
                          </button>
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'dialogue')} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 text-[10px] cursor-pointer">Dialogue</button>
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'camera')} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 text-[10px] cursor-pointer">Camera</button>
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'action')} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 text-[10px] cursor-pointer">Action</button>
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'lighting')} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-cyan-300 text-[10px] cursor-pointer">Lighting</button>
                          <button type="button" disabled={!!shotBusy[shot.id] || shot.locked} onClick={() => handleAiReviseShot(pIdx, sIdx, 'regenerate')} className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 text-[10px] cursor-pointer">Regenerate</button>
                        </div>
                          {part.shots.length > 1 && (
                            <button onClick={() => removeShot(pIdx, sIdx)} className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer" title="Hapus Shot">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-1">
                          <EditableSelect label="Shot Size" value={shot.shotSize || 'Medium Shot (MS)'} onChange={(val) => updateShot(pIdx, sIdx, 'shotSize', val)} options={SHOT_SIZE_PRESETS} />
                          <EditableSelect label="Camera Angle" value={shot.angle || 'Eye-level (Friend POV)'} onChange={(val) => updateShot(pIdx, sIdx, 'angle', val)} options={CAMERA_ANGLE_PRESETS} />
                          <EditableSelect label="Movement" value={shot.movement || 'Handheld Irregular Sway (UGC)'} onChange={(val) => updateShot(pIdx, sIdx, 'movement', val)} options={MOVEMENT_PRESETS} />
                          <EditableSelect label="Style" value={shot.style || 'UGC Natural / Raw iPhone'} onChange={(val) => updateShot(pIdx, sIdx, 'style', val)} options={STYLE_SHOT_PRESETS} />
                          <EditableSelect label="Transisi" value={shot.transition || 'Continuous Take (No Cut)'} onChange={(val) => updateShot(pIdx, sIdx, 'transition', val)} options={TRANSITION_PRESETS} />
                          <EditableSelect label="Ekspresi" value={shot.expression || 'Neutral Relaxed'} onChange={(val) => updateShot(pIdx, sIdx, 'expression', val)} options={EXPRESSION_PRESETS} />
                          <EditableSelect label="Gestur" value={shot.gesture || 'Holding object calmly'} onChange={(val) => updateShot(pIdx, sIdx, 'gesture', val)} options={GESTURE_PRESETS} />
                          <EditableSelect label="Lighting" value={shot.lighting || 'Follow Location Reference (Natural)'} onChange={(val) => updateShot(pIdx, sIdx, 'lighting', val)} options={LIGHTING_PRESETS} />
                          <EditableSelect label="Color Tone" value={shot.colorTone || 'Neutral WB (True-to-Reference)'} onChange={(val) => updateShot(pIdx, sIdx, 'colorTone', val)} options={COLOR_TONE_PRESETS} />
                          <EditableSelect label="End State" value={shot.endState || 'Calm resting pose looking at camera'} onChange={(val) => updateShot(pIdx, sIdx, 'endState', val)} options={END_STATE_PRESETS} />
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Deskripsi Aksi (Teks Bebas)</label>
                            <textarea rows={2} value={shot.action} onChange={(e) => updateShot(pIdx, sIdx, 'action', e.target.value)} placeholder="Jelaskan aksi visual secara spesifik..." className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-slate-100 focus:outline-none focus:border-amber-500 resize-none" />
                          </div>
                          {(() => {
                            const lipSyncOn = shot.lipSyncEnabled !== undefined ? !!shot.lipSyncEnabled : Boolean(shot.dialogue && shot.dialogue.trim());
                            const wordCount = countWords(shot.dialogue);
                            const estSec = estimateSpeechSeconds(shot.dialogue);
                            const shotDur = Number(shot.durationSec) || 0;
                            const isTooLong = lipSyncOn && wordCount > 0 && shotDur > 0 && estSec > shotDur;
                            return (
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={lipSyncOn}
                                      onChange={(e) => updateShot(pIdx, sIdx, 'lipSyncEnabled', e.target.checked)}
                                      className="accent-cyan-500"
                                    />
                                    <span className={`text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 ${lipSyncOn ? 'text-cyan-300' : 'text-slate-400'}`}>
                                      {lipSyncOn ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                                      Enable Lip Sync {lipSyncOn ? '(Aktif)' : '(Ambient Only)'}
                                    </span>
                                  </label>
                                  {lipSyncOn && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const el = document.getElementById(`dlg-${shot.id}`);
                                        if (el) el.focus();
                                      }}
                                      className="text-[10px] text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" /> Revise Dialogue
                                    </button>
                                  )}
                                </div>
                                <textarea
                                  id={`dlg-${shot.id}`}
                                  rows={2}
                                  disabled={!lipSyncOn}
                                  value={shot.dialogue || ''}
                                  onChange={(e) => updateShot(pIdx, sIdx, 'dialogue', e.target.value)}
                                  placeholder={lipSyncOn ? 'Tulis dialog persis di sini...' : 'Ambient Only aktif — dialog tersimpan aman namun dinonaktifkan.'}
                                  className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none resize-none ${
                                    lipSyncOn
                                      ? 'bg-slate-950 border-cyan-500/50 text-amber-200 focus:border-cyan-400'
                                      : 'bg-slate-950/50 border-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                />
                                {lipSyncOn && (
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                                    <span className="text-slate-400">{wordCount} kata · Estimasi: <span className="text-cyan-300 font-mono">{estSec}s</span>{shotDur > 0 ? ` / ${shotDur}s` : ''}</span>
                                    {isTooLong && (
                                      <span className="text-rose-400 font-semibold">⚠ Dialog terlalu panjang untuk durasi shot!</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Ambience (Teks Bebas)</label>
                            <input type="text" value={shot.ambience || ''} onChange={(e) => updateShot(pIdx, sIdx, 'ambience', e.target.value)} placeholder="Contoh: Angin gunung pelan, suara ombak jauh..." className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500" />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">SFX (Teks Bebas)</label>
                            <input type="text" value={shot.sfx || ''} onChange={(e) => updateShot(pIdx, sIdx, 'sfx', e.target.value)} placeholder="Contoh: Bunyi tutup botol dibuka, langkah kaki di batu..." className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-cyan-500" />
                          </div>
                          <div className="lg:col-span-2">
                            <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">External VO Script (Opsional — Terpisah dari Dialog Native Engine)</label>
                            <input type="text" value={shot.externalVo || ''} onChange={(e) => updateShot(pIdx, sIdx, 'externalVo', e.target.value)} placeholder="Naskah voice-over eksternal untuk B-roll jika diselesaikan saat editing..." className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Step 4: Visual Shot Generator */}
          {activeStep === 4 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Tahap 4 — Visual Shot Generator</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Generate satu gambar fotorealistik per shot ({setup.ratio}) menggunakan seluruh gambar referensi yang sudah di-upload.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={downloadAllApprovedImages}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download All Approved
                  </button>
                  <button
                    onClick={generateAllShots}
                    disabled={isGeneratingAll}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 disabled:opacity-50 text-slate-950 text-xs font-bold shadow-lg shadow-amber-500/20 transition cursor-pointer"
                  >
                    {isGeneratingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    {isGeneratingAll ? 'Generating All...' : 'Generate All Shots'}
                  </button>
                </div>
              </div>

              {parts.map((part, pIdx) => (
                <section key={part.id} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h3 className="text-base font-bold text-amber-300">{part.title}</h3>
                    <span className="text-xs font-mono text-cyan-400">{part.timeRange}</span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {part.shots.map((shot) => {
                      const entry = shotVisuals[shot.id];
                      const versions = entry?.versions || [];
                      const activeIdx = entry?.activeVersionIndex ?? Math.max(0, versions.length - 1);
                      const activeVer = versions[activeIdx];
                      const status = shotGenStatus[shot.id] || (activeVer ? 'done' : 'idle');
                      const errMsg = shotGenErrors[shot.id];
                      const isBusy = status === 'generating' || status === 'revising';
                      const aspectClass = setup.ratio === '16:9' ? 'aspect-video' : setup.ratio === '1:1' ? 'aspect-square' : 'aspect-[9/16]';

                      return (
                        <div key={shot.id} className={`rounded-2xl bg-[#111726] border overflow-hidden flex flex-col ${entry?.approved ? 'border-emerald-500/50' : 'border-slate-800/80'}`}>
                          <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[11px] font-bold">{shot.id}</span>
                              <span className="text-[11px] font-mono text-cyan-300">{shot.time} ({shot.durationSec || 0}s)</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              isBusy ? 'bg-amber-500/20 text-amber-300' :
                              status === 'error' ? 'bg-rose-500/20 text-rose-300' :
                              entry?.needsUpdate ? 'bg-amber-500/25 text-amber-200 border border-amber-500/40' :
                              entry?.approved ? 'bg-emerald-500/20 text-emerald-300' :
                              activeVer ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {isBusy ? (status === 'revising' ? 'Revising...' : 'Generating...') :
                               status === 'error' ? 'Gagal' :
                               entry?.needsUpdate ? 'Needs Update' :
                               entry?.approved ? 'Approved (Start Frame)' :
                               activeVer ? `v${activeIdx + 1} Ready` : 'Belum di-generate'}
                            </span>
                          </div>

                          <div className="p-4 flex flex-col sm:flex-row gap-4 flex-1">
                            {/* Thumbnail */}
                            <div className={`w-full sm:w-44 shrink-0 ${aspectClass} rounded-xl bg-slate-950 border border-slate-800 overflow-hidden relative flex items-center justify-center`}>
                              {isBusy ? (
                                <div className="flex flex-col items-center gap-2 text-amber-300 p-3 text-center">
                                  <Loader2 className="w-6 h-6 animate-spin" />
                                  <span className="text-[10px] font-medium">{status === 'revising' ? 'Menerapkan revisi...' : 'Menghasilkan gambar...'}</span>
                                </div>
                              ) : activeVer?.imageUrl ? (
                                <img
                                  src={activeVer.imageUrl}
                                  alt={shot.id}
                                  onClick={() => setLightboxAsset({ id: `${shot.id} (v${activeIdx + 1})`, file: buildImageFilename(pIdx, shot.id, activeIdx + 1), control: shot.action, imageUrl: activeVer.imageUrl })}
                                  className="w-full h-full object-contain cursor-zoom-in"
                                />
                              ) : (
                                <div className="text-center p-3 space-y-1 text-slate-500">
                                  <ImageIcon className="w-6 h-6 mx-auto opacity-50" />
                                  <div className="text-[10px]">Rasio {setup.ratio}</div>
                                </div>
                              )}
                            </div>

                            {/* Details & Controls */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                              <div className="space-y-1.5">
                                <div className="text-[11px] font-semibold text-slate-200">{shot.shotSize} · {shot.angle}</div>
                                <p className="text-[11px] text-slate-400 line-clamp-3">{shot.action}</p>
                                {errMsg && (
                                  <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[10px] text-rose-300 space-y-1.5">
                                    <div>Error: {errMsg}</div>
                                    <button onClick={() => generateShotVisual(part, shot, '')} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-semibold cursor-pointer">
                                      <RotateCcw className="w-3 h-3" /> Retry
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="space-y-2">
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    onClick={() => generateShotVisual(part, shot, '')}
                                    disabled={isBusy}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-[11px] font-bold cursor-pointer"
                                  >
                                    {activeVer ? <RefreshCw className="w-3 h-3" /> : <Wand2 className="w-3 h-3" />}
                                    {activeVer ? 'Regenerate' : 'Generate Visual'}
                                  </button>
                                  {activeVer && (
                                    <>
                                      <button
                                        onClick={() => setLightboxAsset({ id: `${shot.id} (v${activeIdx + 1})`, file: buildImageFilename(pIdx, shot.id, activeIdx + 1), control: shot.action, imageUrl: activeVer.imageUrl })}
                                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold cursor-pointer"
                                      >
                                        <ZoomIn className="w-3 h-3" /> Preview
                                      </button>
                                      <button
                                        onClick={() => toggleApproveShot(shot.id)}
                                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                          entry?.approved ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30'
                                        }`}
                                      >
                                        <Check className="w-3 h-3" /> {entry?.approved ? 'Approved' : 'Approve'}
                                      </button>
                                      <button
                                        onClick={() => downloadImage(activeVer.imageUrl, buildImageFilename(pIdx, shot.id, activeIdx + 1))}
                                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-semibold cursor-pointer"
                                      >
                                        <Download className="w-3 h-3" /> Download
                                      </button>
                                    </>
                                  )}
                                </div>

                                {/* Revision Box */}
                                {activeVer && (
                                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                                      <span className="font-semibold flex items-center gap-1"><History className="w-3 h-3" /> Versi ({versions.length})</span>
                                      <div className="flex items-center gap-1">
                                        {versions.map((v, vIdx) => (
                                          <button
                                            key={v.id}
                                            onClick={() => setShotVisuals((prev) => ({ ...prev, [shot.id]: { ...prev[shot.id], activeVersionIndex: vIdx } }))}
                                            className={`px-1.5 py-0.5 rounded font-mono cursor-pointer ${
                                              vIdx === activeIdx ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                            }`}
                                          >
                                            v{vIdx + 1}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <textarea
                                      rows={2}
                                      value={revisionInputs[shot.id] || ''}
                                      onChange={(e) => setRevisionInputs((prev) => ({ ...prev, [shot.id]: e.target.value }))}
                                      placeholder="Instruksi revisi manual (ubah hanya bagian yang diminta)..."
                                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700/80 text-[11px] text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
                                    />
                                    <button
                                      onClick={() => generateShotVisual(part, shot, revisionInputs[shot.id] || '')}
                                      disabled={isBusy || !(revisionInputs[shot.id] || '').trim()}
                                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 disabled:opacity-40 border border-cyan-500/40 text-cyan-200 text-[11px] font-semibold cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" /> Apply Revision
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Step 5: Prompt Studio */}
          {activeStep === 5 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Tahap 5 — Prompt Studio</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Live generator prompt berbahasa Inggris yang tersinkronisasi dari seluruh tahap. Anda dapat mengedit manual, menyalin, atau mengunduh ke file teks.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleCopy(allPromptsText, 'all-prompts')}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition cursor-pointer"
                  >
                    {copiedKey === 'all-prompts' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedKey === 'all-prompts' ? 'Semua Tersalin!' : 'Copy All Parts'}
                  </button>
                  <button
                    onClick={() => {
                      const safeTitle = (brief.title || 'framecraft_prompts').toLowerCase().replace(/[^a-z0-9]+/g, '_');
                      handleDownloadText(allPromptsText, `${safeTitle}_all_prompts.txt`);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export All (.txt)
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {parts.map((part, pIdx) => {
                  const autoPrompt = generatePartPrompt(part, pIdx);
                  const isEdited = customPrompts[part.id] !== undefined;
                  const displayedPrompt = isEdited ? customPrompts[part.id] : autoPrompt;

                  return (
                    <section key={part.id} className="rounded-2xl bg-[#111726] border border-slate-800/80 overflow-hidden">
                      <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{part.title}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[10px]">{part.timeRange}</span>
                          {isEdited && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                              Edited Manual
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {isEdited && (
                            <button
                              onClick={() => setCustomPrompts((prev) => {
                                const next = { ...prev };
                                delete next[part.id];
                                return next;
                              })}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300 border border-slate-700 cursor-pointer"
                              title="Kembalikan ke hasil generator otomatis"
                            >
                              <RotateCcw className="w-3 h-3" /> Reset Auto
                            </button>
                          )}
                          <button
                            onClick={() => handleCopy(displayedPrompt, part.id)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300 cursor-pointer"
                          >
                            {copiedKey === part.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copiedKey === part.id ? 'Tersalin!' : 'Copy Prompt'}
                          </button>
                          <button
                            onClick={() => {
                              const safeTitle = (brief.title || 'framecraft').toLowerCase().replace(/[^a-z0-9]+/g, '_');
                              handleDownloadText(displayedPrompt, `${safeTitle}_part${pIdx + 1}.txt`);
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" /> Download .txt
                          </button>
                        </div>
                      </div>
                      <div className="p-4">
                        <textarea
                          rows={16}
                          value={displayedPrompt}
                          onChange={(e) => setCustomPrompts((prev) => ({ ...prev, [part.id]: e.target.value }))}
                          className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-amber-500 resize-y"
                        />
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 6: Character Sheet 3x3 Generator */}
          {activeStep === 6 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Tahap 6 — Character Reference Sheet (3×3)</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Generator prompt referensi karakter grid 3×3 rasio 3:4 latar putih bersih (#FFFFFF) untuk menjaga konsistensi lintas sudut kamera.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-4">
                  <h3 className="text-sm font-bold text-amber-300">Metadata Karakter</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Nama Karakter</label>
                      <input type="text" value={charSheet.name} onChange={(e) => setCharSheet({ ...charSheet, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Gender</label>
                      <select value={charSheet.gender} onChange={(e) => setCharSheet({ ...charSheet, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500">
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Non-binary">Non-binary</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Tinggi Badan (cm)</label>
                      <input type="text" value={charSheet.height} onChange={(e) => setCharSheet({ ...charSheet, height: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Berat Badan (kg)</label>
                      <input type="text" value={charSheet.weight} onChange={(e) => setCharSheet({ ...charSheet, weight: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-cyan-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Gaya Rambut</label>
                    <input type="text" value={charSheet.hair} onChange={(e) => setCharSheet({ ...charSheet, hair: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Wardrobe / Pakaian</label>
                    <input type="text" value={charSheet.wardrobe} onChange={(e) => setCharSheet({ ...charSheet, wardrobe: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Catatan Tambahan</label>
                    <textarea rows={3} value={charSheet.notes} onChange={(e) => setCharSheet({ ...charSheet, notes: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700/80 text-xs text-white focus:outline-none focus:border-amber-500 resize-none" />
                  </div>
                </section>

                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-cyan-300">Prompt Character Sheet (Siap Salin)</h3>
                    <button
                      onClick={() => handleCopy(charSheetPrompt, 'char-sheet')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      {copiedKey === 'char-sheet' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 'char-sheet' ? 'Tersalin!' : 'Copy Prompt'}
                    </button>
                  </div>
                  <textarea
                    readOnly
                    rows={14}
                    value={charSheetPrompt}
                    className="w-full flex-1 p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-200 leading-relaxed focus:outline-none resize-none"
                  />
                </section>
              </div>
            </div>
          )}

          {/* Step 7: QC & Diagnosa */}
          {activeStep === 7 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Tahap 7 — QC Checklist & Diagnosa Cepat</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Periksa kualitas produksi sebelum melakukan render video final di engine pilihan Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <ShieldCheck className="w-4 h-4" /> Checklist Kualitas Pra-Render
                  </div>
                  <div className="space-y-2">
                    {QC_ITEMS.map((item, idx) => {
                      const checked = !!qcChecks[idx];
                      return (
                        <label key={idx} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${checked ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-100' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => setQcChecks((prev) => ({ ...prev, [idx]: e.target.checked }))}
                            className="mt-0.5 accent-emerald-500"
                          />
                          <span className="text-xs leading-relaxed">{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                <section className="p-5 rounded-2xl bg-[#111726] border border-slate-800/80 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                    <Wrench className="w-4 h-4" /> Diagnosa & Solusi Cepat
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {TROUBLESHOOTING_ISSUES.map((issue) => (
                      <button
                        key={issue.id}
                        onClick={() => setSelectedIssue(issue.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          selectedIssue === issue.id
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {issue.title}
                      </button>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <h4 className="text-xs font-bold text-cyan-300">{activeIssue.title}</h4>
                    <ul className="space-y-1.5">
                      {activeIssue.fixes.map((fix, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{fix}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Lightbox Modal untuk Preview Gambar Aset & Hasil Generation */}
      {lightboxAsset && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxAsset(null)}
        >
          <div
            className="max-w-4xl w-full rounded-2xl bg-[#111726] border border-slate-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{lightboxAsset.id} — {lightboxAsset.file}</div>
                {lightboxAsset.control && <div className="text-[11px] text-slate-400 truncate">{lightboxAsset.control}</div>}
              </div>
              <button
                onClick={() => setLightboxAsset(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                title="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-slate-950 max-h-[80vh]">
              <img
                src={lightboxAsset.imageUrl}
                alt={lightboxAsset.id}
                className="max-h-[75vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
