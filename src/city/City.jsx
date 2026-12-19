import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './city.css';
import { districts, links, tour, RESUME_URL } from './data.js';
import { createCity } from './engine.js';

const TOUR_MS = 8500;

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
};

export default function City({ onClose }) {
  const host = useRef(null);
  const api = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!hasWebGL());
  const [sel, setSel] = useState(null);
  const [hover, setHover] = useState(null);
  const [night, setNight] = useState(false);
  const [step, setStep] = useState(-1);
  const [intro, setIntro] = useState(true);
  const [activeD, setActiveD] = useState(null);

  const itemsById = useMemo(() => {
    const m = {};
    districts.forEach((d) => d.items.forEach((i) => { m[i.id] = { ...i, district: d }; }));
    return m;
  }, []);

  // refs so engine callbacks always see current handlers
  const tourRef = useRef(-1);
  tourRef.current = step;

  const stopTour = useCallback(() => { setStep(-1); }, []);

  const selectItem = useCallback((id, fly = true) => {
    setSel(id);
    api.current?.select(id);
    if (id) {
      setActiveD(itemsById[id].district.id);
      if (fly) api.current?.flyToItem(id, 1500);
    }
  }, [itemsById]);

  useEffect(() => {
    if (failed || !host.current) return undefined;
    let city;
    try {
      city = createCity(host.current, { districts, links }, {
        onReady: () => setReady(true),
        onSelect: (id) => { setIntro(false); if (tourRef.current >= 0) setStep(-1); selectItem(id, !!id); if (!id) { setSel(null); } },
        onHover: (id) => setHover(id),
        onDistrict: (id) => { setIntro(false); setStep(-1); setSel(null); api.current?.select(null); setActiveD(id); api.current?.flyToDistrict(id, 1700); },
        onUserMove: () => { if (tourRef.current >= 0) setStep(-1); },
      });
      api.current = city;
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
    return () => { city?.dispose(); api.current = null; };
  }, [failed, selectItem]);

  // guided tour
  useEffect(() => {
    if (step < 0 || !api.current) return undefined;
    const stop = tour[step];
    setSel(null); api.current.select(null);
    if (stop.id === 'overview') { api.current.overview(2600); setActiveD(null); }
    else { api.current.flyToDistrict(stop.id, 2400); setActiveD(stop.id); }
    const t = setTimeout(() => { if (step < tour.length - 1) setStep(step + 1); else setStep(-1); }, TOUR_MS);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => { api.current?.setNight(night); }, [night, ready]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') { if (sel) { setSel(null); api.current?.select(null); } else if (step >= 0) setStep(-1); else onClose(); }
      if (step >= 0 && e.key === 'ArrowRight') setStep((s) => Math.min(tour.length - 1, s + 1));
      if (step >= 0 && e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [sel, step, onClose]);

  const startTour = () => { setIntro(false); setStep(0); };
  const resetView = () => { setStep(-1); setSel(null); api.current?.select(null); setActiveD(null); api.current?.overview(1800); };
  const item = sel ? itemsById[sel] : null;
  const hovered = hover && hover !== sel ? itemsById[hover] : null;

  if (failed) {
    return (
      <div className="city" role="dialog" aria-label="Career City">
        <div className="city-fail">
          <h2>3D isn&rsquo;t available here</h2>
          <p>Career City needs WebGL, which this browser or device doesn&rsquo;t seem to support.</p>
          <button className="c-btn solid" onClick={onClose}>Back to portfolio</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`city ${night ? 'is-night' : ''}`} role="dialog" aria-label="Career City — an explorable 3D map of Kappa Jogarao's career">
      <div className="sky sky-day" /><div className="sky sky-night" />
      <div ref={host} className="city-host" />

      {!ready && <div className="city-loading"><span className="mono">Building the city…</span><i /></div>}

      {/* top-left brand */}
      <div className="c-brand">
        <span className="mono">Career City</span>
        <h2>Kappa <em>Jogarao</em></h2>
        <p>Python Full Stack Developer · Bangalore</p>
      </div>

      {/* top-right actions */}
      <div className="c-actions">
        <button className={`c-btn ${step >= 0 ? 'on' : ''}`} onClick={() => (step >= 0 ? stopTour() : startTour())}>{step >= 0 ? '■ Stop tour' : '▶ Guided tour'}</button>
        <button className="c-btn" onClick={() => setNight(!night)}>{night ? '☀ Day' : '☾ Night'}</button>
        <button className="c-btn" onClick={resetView}>⌂ Overview</button>
        <a className="c-btn" href={RESUME_URL} download>Résumé ↓</a>
        <button className="c-btn solid" onClick={onClose} aria-label="Close city">✕ Close</button>
      </div>

      {/* intro card */}
      {ready && intro && step < 0 && !item && (
        <div className="c-intro">
          <span className="mono">Welcome</span>
          <h3>My career, as a city you can walk around.</h3>
          <p>Every district is a part of my journey. Every building is something I know, studied or shipped. The glowing streams show how one thing feeds the next.</p>
          <div className="c-intro-btns">
            <button className="c-btn solid" onClick={startTour}>▶ Take the guided tour</button>
            <button className="c-btn" onClick={() => setIntro(false)}>Explore freely</button>
          </div>
          <span className="mono hint">Drag to rotate · scroll to zoom · right-drag to pan · click a building</span>
        </div>
      )}

      {/* tour caption */}
      {step >= 0 && (
        <div className="c-tour" key={step}>
          <div className="c-tour-top">
            <span className="mono">Stop {String(step + 1).padStart(2, '0')} / {String(tour.length).padStart(2, '0')}</span>
            <div>
              <button className="c-icon" disabled={step === 0} onClick={() => setStep(step - 1)} aria-label="Previous">←</button>
              <button className="c-icon" onClick={() => (step < tour.length - 1 ? setStep(step + 1) : setStep(-1))} aria-label="Next">→</button>
            </div>
          </div>
          <h3>{tour[step].title}</h3>
          <p>{tour[step].text}</p>
          <div className="c-progress"><span style={{ animationDuration: `${TOUR_MS}ms` }} /></div>
        </div>
      )}

      {/* hover tooltip */}
      {hovered && !item && <div className="c-hover"><b>{hovered.label}</b><span>{hovered.district.name}</span></div>}

      {/* info panel */}
      {item && (
        <aside className="c-panel" key={item.id} style={{ '--c': item.district.color }}>
          <button className="c-x" onClick={() => { setSel(null); api.current?.select(null); }} aria-label="Close panel">✕</button>
          <span className="c-kind"><i />{item.district.name}</span>
          <h3>{item.title}</h3>
          <div className="mono c-meta">{item.meta}</div>
          <p>{item.text}</p>
          {item.tags?.length > 0 && <div className="c-tags">{item.tags.map((t) => <span key={t}>{t}</span>)}</div>}
          {item.url && <a className="c-btn solid c-cta" href={item.url} target={item.url.startsWith('http') ? '_blank' : undefined} rel="noreferrer" {...(item.url === RESUME_URL ? { download: true } : {})}>{item.cta || 'Open ↗'}</a>}
          <div className="c-sibs">
            <span className="mono">In this district</span>
            {item.district.items.map((s) => (
              <button key={s.id} className={s.id === item.id ? 'on' : ''} onClick={() => selectItem(s.id)}>{s.label}</button>
            ))}
          </div>
        </aside>
      )}

      {/* district bar */}
      <nav className="c-districts" aria-label="Districts">
        {districts.map((d) => (
          <button key={d.id} className={activeD === d.id ? 'on' : ''} style={{ '--c': d.color }}
            onClick={() => { setIntro(false); setStep(-1); setSel(null); api.current?.select(null); setActiveD(d.id); api.current?.flyToDistrict(d.id, 1700); }}>
            <i />{d.sub}
          </button>
        ))}
      </nav>

      <div className="c-credit mono">An educational visual portfolio · inspired by PGSimCity</div>
    </div>
  );
}
