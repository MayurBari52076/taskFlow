import { useEffect } from 'react';
import { useTheme, SCALES } from '../../context/ThemeContext.jsx';
import { HEADING_FONTS, BODY_FONTS, MONO_FONTS, preloadAllFonts } from '../../appearance/fonts.js';

// Radio tile used by every group (native radios -> keyboard + screen-reader friendly).
function Option({ name, value, checked, onChange, children, className = '' }) {
  return (
    <label className={`ap-opt ${className}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

function FontGroup({ legend, kind, list, current, sampleClass, scopeAttr, onPick }) {
  return (
    <fieldset className="ap-section">
      <legend className="eyebrow">{legend}</legend>
      <div className="ap-grid ap-grid--2">
        {list.map((f) => (
          <Option key={f.id} name={`ap-${kind}`} value={f.id} checked={current === f.id} onChange={() => onPick(f.id)}>
            {/* data-*font scopes this font's stack onto the sample only (live preview) */}
            <span className={`ap-sample ${sampleClass}`} {...{ [scopeAttr]: f.id }} aria-hidden="true">Aa</span>
            <span className="ap-fontname">
              <span className="ap-name">{f.name}</span>
              <span className="ap-note">{f.note}</span>
            </span>
          </Option>
        ))}
      </div>
    </fieldset>
  );
}

export default function AppearancePanel() {
  const { theme, themes, heading, body, mono, density, scale, reduceMotion, update, reset } = useTheme();

  // Previews need every font; load them lazily the first time the picker is shown.
  useEffect(() => { preloadAllFonts(); }, []);

  return (
    <div className="ap-panel">
      <fieldset className="ap-section">
        <legend className="eyebrow">Theme</legend>
        <div className="ap-grid ap-grid--2">
          {themes.map((t) => (
            <Option key={t.id} name="ap-theme" value={t.id} checked={theme === t.id} onChange={() => update({ theme: t.id })} className="ap-opt--col">
              <span className="ap-swatch" data-theme={t.id} aria-hidden="true"><i /><i /><i /></span>
              <span className="ap-name">{t.name}</span>
              <span className="ap-note">{t.mode}</span>
            </Option>
          ))}
        </div>
      </fieldset>

      <FontGroup legend="Heading font" kind="heading" list={HEADING_FONTS} current={heading} sampleClass="ap-sample--h" scopeAttr="data-hfont" onPick={(id) => update({ heading: id })} />
      <FontGroup legend="Body font" kind="body" list={BODY_FONTS} current={body} sampleClass="ap-sample--b" scopeAttr="data-bfont" onPick={(id) => update({ body: id })} />
      <FontGroup legend="Mono font" kind="mono" list={MONO_FONTS} current={mono} sampleClass="ap-sample--m" scopeAttr="data-mfont" onPick={(id) => update({ mono: id })} />

      <fieldset className="ap-section">
        <legend className="eyebrow">Density</legend>
        <div className="ap-seg">
          {['comfortable', 'compact'].map((d) => (
            <Option key={d} name="ap-density" value={d} checked={density === d} onChange={() => update({ density: d })}>
              <span className="ap-name">{d === 'comfortable' ? 'Comfortable' : 'Compact'}</span>
            </Option>
          ))}
        </div>
      </fieldset>

      <fieldset className="ap-section">
        <legend className="eyebrow">Text size</legend>
        <div className="ap-seg">
          {SCALES.map((s) => (
            <Option key={s} name="ap-scale" value={String(s)} checked={scale === s} onChange={() => update({ scale: s })}>
              <span className="ap-name">{s}%</span>
            </Option>
          ))}
        </div>
      </fieldset>

      <label className="ap-check">
        <input type="checkbox" checked={reduceMotion} onChange={(e) => update({ reduceMotion: e.target.checked })} />
        Reduce motion
      </label>

      <button type="button" className="btn" onClick={reset}>Reset to defaults</button>
    </div>
  );
}
