import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Area,
  AudioPlayer,
  Dropdown,
  Field,
  Segmented,
  Select,
  Slider,
  Switch,
  type SelectOption,
} from '@waiyubaodian/ui-kit';
import {
  THEMES,
  applyTheme,
  resolveTheme,
  saveTheme,
  resetTheme,
  isAutoTheme,
  type Language,
  type ThemeId,
} from '@waiyubaodian/ui-kit/theme';

import '../src/styles/tokens.css';
import '../src/styles/dropdown.css';
import '../src/styles/components.css';
import './demo.css';

const LANGS: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
];

const LANGUAGE_OPTIONS: SelectOption[] = [
  { value: 'en', label: '英语', sublabel: 'English' },
  { value: 'ja', label: '日语', sublabel: '日本語' },
  { value: 'ko', label: '韩语', sublabel: '한국어' },
];

/** 生成一段 3 秒正弦波 WAV（data URI），给 AudioPlayer 演示用，无需外部音频文件。 */
function makeDemoWav(): string {
  const sampleRate = 8000;
  const seconds = 3;
  const total = sampleRate * seconds;
  const buffer = new ArrayBuffer(44 + total * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + total * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, total * 2, true);
  for (let i = 0; i < total; i += 1) {
    const t = i / sampleRate;
    const envelope = Math.min(1, t * 4) * Math.min(1, (seconds - t) * 4);
    const sample = Math.sin(2 * Math.PI * 440 * t) * 0.25 * envelope;
    view.setInt16(44 + i * 2, sample * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeId>(() => resolveTheme('en'));
  const [name, setName] = useState('林小满');
  const [note, setNote] = useState('把今天的生词抄写三遍，晚饭后再听一遍录音。');
  const [lang2, setLang2] = useState<string>('ja');
  const [auto, setAuto] = useState(true);
  const [rate, setRate] = useState(0.9);
  const [mode, setMode] = useState('sentence');
  const [openHint, setOpenHint] = useState('');
  const audioSrc = useMemo(() => makeDemoWav(), []);

  function switchLang(next: Language) {
    setLang(next);
    const nextTheme = resolveTheme(next);
    setTheme(nextTheme);
    applyTheme(nextTheme, next);
  }

  function pickTheme(id: ThemeId) {
    setTheme(id);
    saveTheme(lang, id);
    applyTheme(id, lang);
  }

  function backToAuto() {
    resetTheme(lang);
    const next = resolveTheme(lang);
    setTheme(next);
    applyTheme(next, lang);
  }

  return (
    <div className="demo-shell">
      <header className="demo-head liquid-glass-frame">
        <div className="liquid-glass-inner">
          <div className="demo-title">
            <h1>@waiyubaodian/ui-kit</h1>
            <p>流光玻璃组件库 · 8 套系统配色 · en / ja / ko 自动换肤</p>
          </div>

          <div className="demo-controls">
            <Segmented
              label="语种"
              value={lang}
              onChange={(v) => switchLang(v as Language)}
              options={LANGS.map((l) => ({ value: l.value, label: l.label }))}
            />
            <div className="demo-swatches">
              <span className="demo-swatches-label">主题</span>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={`${t.name} · ${t.en}`}
                  aria-label={t.name}
                  className={`demo-swatch${theme === t.id ? ' active' : ''}`}
                  style={{ background: t.swatch }}
                  onClick={() => pickTheme(t.id)}
                />
              ))}
              <button type="button" className="demo-auto" onClick={backToAuto} disabled={isAutoTheme(lang)}>
                跟随语种
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="demo-grid">
        <section className="demo-card">
          <h2>表单控件</h2>
          <Field
            label="昵称"
            value={name}
            onChange={setName}
            placeholder="请输入昵称"
            hint="2–16 个字符"
            leading={<span className="demo-avatar">林</span>}
          />
          <Field label="只读字段" value="外语考证宝典 · 阅读理解" onChange={() => {}} disabled />
          <Field label="错误态" value="" onChange={() => {}} invalid hint="这一项必填" />
          <Area label="学习笔记" value={note} onChange={setNote} rows={4} hint="支持换行，样式随主题" />
          <Select
            label="目标语种"
            value={lang2}
            onChange={setLang2}
            options={LANGUAGE_OPTIONS}
            matchWidth
          />
          <Switch label="自动朗读" hint="每个句子读两遍" checked={auto} onChange={setAuto} />
          <Slider label="语速" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} display={`${rate.toFixed(1)}×`} />
          <Segmented
            label="朗读方式"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'sentence', label: '逐句' },
              { value: 'paragraph', label: '整段' },
              { value: 'word', label: '逐词', disabled: true },
            ]}
          />
        </section>

        <section className="demo-card">
          <h2>通用下拉</h2>
          <Dropdown
            value={lang2}
            onChange={(v) => setLang2(v)}
            options={[
              { value: 'en', label: '英语', sublabel: 'English · CET-4 / CET-6' },
              { value: 'ja', label: '日语', sublabel: '日本語 · JLPT N2' },
              { value: 'ko', label: '韩语', sublabel: '한국어 · TOPIK 3' },
            ]}
            placeholder="请选择语种"
            matchWidth
            onOpenChange={(open) => setOpenHint(open ? '菜单已展开（可在此懒加载数据）' : '菜单已收起')}
          />
          <p className="demo-note">{openHint || '展开时会回调 onOpenChange'}</p>

          <h2>音频播放器</h2>
          <AudioPlayer src={audioSrc} label="录音回放" />
          <p className="demo-note">开播会自动抢占出声权，停掉其它播放器与 TTS。</p>

          <h2>纯 CSS 用法</h2>
          <div className="demo-css">
            <label className="ui-field block">
              <span className="ui-field-label">手写标签</span>
              <span className="ui-input-wrap ui-md">
                <input className="ui-input" placeholder="样式来自 tokens.css" />
              </span>
              <span className="ui-field-hint">无 React 也能用同一套观感</span>
            </label>
            <div className="ui-switch-row">
              <button type="button" role="switch" aria-checked="true" className="ui-switch on">
                <span className="ui-switch-knob" />
              </button>
              <span className="ui-switch-text">
                <span className="ui-switch-label">手写开关</span>
              </span>
            </div>
          </div>
        </section>

        <section className="demo-card">
          <h2>主题令牌</h2>
          <div className="demo-tokens">
            {[
              { name: '--accent', style: { background: 'var(--accent)' } },
              { name: '--accent-soft', style: { background: 'var(--accent-soft)' } },
              { name: '--accent-glow', style: { background: 'var(--accent-glow)' } },
              { name: '--glass', style: { background: 'var(--glass)' } },
              { name: '--glass-line', style: { background: 'var(--glass-line)' } },
              { name: '--ink', style: { background: 'var(--ink)' } },
              { name: '--muted', style: { background: 'var(--muted)' } },
              { name: '--radius', style: { background: 'var(--accent-light)', borderRadius: '11px' } },
            ].map((token) => (
              <div key={token.name} className="demo-token">
                <span className="demo-token-chip" style={token.style} />
                <code>{token.name}</code>
              </div>
            ))}
          </div>
          <p className="demo-note">
            令牌定义在 <code>dist/tokens.css</code>，换肤只改 <code>&lt;html data-theme&gt;</code>。
          </p>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
