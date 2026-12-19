import { createElement, lazy, Suspense, useEffect, useRef, useState } from 'react';
import HeroImage from './assets/HeroImage.jpg';
import {
  profile, statement, principles, expertise, experience, projects, marquee, stats,
} from './data';

/* Content is visible by default. Animation is progressive enhancement (CSS only),
   so nothing can get stuck invisible. */

const CityTour = lazy(() => import('./city/City.jsx'));

const R = ({ as = 'div', d = 0, className = '', children, ...rest }) =>
  createElement(as, { className: `rv ${className}`, style: { '--d': `${d}s` }, ...rest }, children);

const SectionHead = ({ index, label }) => (
  <R className="section-head">
    <span className="mono">{index}</span>
    <span className="rule" />
    <span className="mono">{label}</span>
  </R>
);

const ScrollText = ({ text }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const words = [...el.children];
    let raf;
    const update = () => {
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.35 + r.height)));
      const n = words.length;
      words.forEach((w, i) => {
        const t = Math.min(1, Math.max(0, p * n * 1.15 - i));
        w.style.opacity = (0.2 + 0.8 * t).toFixed(3);
      });
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <p ref={ref} className="statement">
      {text.split(' ').map((w, i) => <span key={i} className="word">{w}{' '}</span>)}
    </p>
  );
};

const Magnetic = ({ children, className = '', ...rest }) => {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
  };
  return (
    <a className={`mag ${className}`} onMouseMove={move} onMouseLeave={(e) => { e.currentTarget.style.transform = ''; }} data-hover {...rest}>
      {children}
    </a>
  );
};

const tiltMove = (e) => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--ry', `${x * 10}deg`);
  el.style.setProperty('--rx', `${-y * 10}deg`);
  el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
  el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
};
const tiltLeave = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

const Counter = ({ to, suffix = '' }) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.textContent = '0' + suffix;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 2200;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round((1 - Math.pow(1 - k, 4)) * to) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    const safety = setTimeout(() => { el.textContent = to + suffix; }, 12000);
    return () => { io.disconnect(); clearTimeout(safety); };
  }, [to, suffix]);
  return <span ref={ref}>{to}{suffix}</span>;
};

/* ---------- chrome ---------- */

const Preloader = ({ leaving }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t0 = Date.now(), dur = 2800;
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / dur);
      setN(Math.round((1 - Math.pow(1 - k, 2.2)) * 100));
      if (k >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={`preloader ${leaving ? 'leave' : ''}`}>
      <div className="pre-top"><span className="mono">Kappa Jogarao</span><span className="mono">Portfolio — {new Date().getFullYear()}</span></div>
      <div className="pre-mid">
        <div className="pre-count">{String(n).padStart(3, '0')}</div>
        <div className="pre-words"><span>Python</span><span>React</span><span>Django</span><span>Craft</span></div>
      </div>
      <div className="pre-bar"><span style={{ width: `${n}%` }} /></div>
    </div>
  );
};

const Cursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.body.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf;
    const root = document.documentElement;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.current.style.transform = `translate(${x}px,${y}px)`;
      root.style.setProperty('--mx', `${x}px`);
      root.style.setProperty('--my', `${y}px`);
      ring.current.classList.toggle('hot', !!e.target.closest('a,button,input,textarea,[data-hover]'));
    };
    const loop = () => {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.current.style.transform = `translate(${rx}px,${ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('mousemove', move);
    loop();
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(raf); document.body.classList.remove('has-cursor'); };
  }, []);
  return (<><div ref={ring} className="cursor-ring" /><div ref={dot} className="cursor-dot" /></>);
};

const Clock = () => {
  const [t, setT] = useState('');
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString('en-GB', { timeZone: profile.tz, hour: '2-digit', minute: '2-digit' }));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return <span className="mono">{profile.city.split(',')[0]} · {t} IST</span>;
};

const links = [['About', 'about'], ['Expertise', 'expertise'], ['Experience', 'experience'], ['Work', 'work'], ['Contact', 'contact']];

const Nav = ({ onCity }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="progress" />
      <header className="nav">
        <a href="#top" className="logo" data-hover>KJ<span>.</span></a>
        <nav className={open ? 'open' : ''}>
          {links.map(([l, id]) => (<a key={id} href={`#${id}`} onClick={() => setOpen(false)} data-hover>{l}</a>))}
        </nav>
        <div className="nav-meta"><Clock /></div>
        <button className="nav-city" onClick={onCity} data-hover><i /> City Tour <b>↗</b></button>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}><span /><span /></button>
      </header>
    </>
  );
};

/* ---------- sections ---------- */

const Hero = () => (
  <section id="top" className="hero">
    <div className="aurora" aria-hidden><i /><i /><i /></div>
    <div className="hero-top mono">
      <span className="status"><i /> Available for opportunities</span>
      <span>Full Stack · Est. 2025</span>
    </div>
    <h1 className="hero-name">
      <span className="line"><span style={{ '--d': '0.3s' }}>Kappa</span></span>
      <span className="line"><span className="outline" style={{ '--d': '0.55s' }}>Jogarao</span></span>
    </h1>
    <div className="hero-grid">
      <p className="hero-lede"><em>{profile.role}</em> crafting considered, scalable web software — from database to interface.</p>
      <div className="hero-photo-wrap" onMouseMove={tiltMove} onMouseLeave={tiltLeave}>
        <figure className="hero-photo"><img src={HeroImage} alt="Kappa Jogarao" /><span className="sheen" /></figure>
        <svg className="badge" viewBox="0 0 120 120" aria-hidden>
          <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
          <text><textPath href="#circ">AVAILABLE FOR WORK • FULL STACK • PYTHON • REACT • </textPath></text>
        </svg>
      </div>
      <div className="hero-cta">
        <Magnetic href="#work" className="btn">View selected work <b>↓</b></Magnetic>
        <Magnetic href="#contact" className="btn ghost">Get in touch</Magnetic>
      </div>
    </div>
  </section>
);

const Marquee = () => (
  <div className="marquee" aria-hidden>
    <div className="marquee-track">
      {[0, 1].map((k) => (
        <div key={k} className="marquee-set">
          {marquee.map((m) => (<span key={m + k}>{m}<i>✦</i></span>))}
        </div>
      ))}
    </div>
  </div>
);

const Stats = () => (
  <section className="stats">
    {stats.map((s, i) => (
      <R key={s.label} d={i * 0.12} className="stat">
        <div className="stat-n"><Counter to={s.value} suffix={s.suffix} /></div>
        <div className="mono">{s.label}</div>
      </R>
    ))}
  </section>
);

const About = () => (
  <section id="about" className="section">
    <SectionHead index="01" label="Philosophy" />
    <ScrollText text={statement} />
    <div className="principles">
      {principles.map(([t, d], i) => (
        <R key={t} d={i * 0.12} className="principle tilt" onMouseMove={tiltMove} onMouseLeave={tiltLeave}>
          <span className="mono">{String(i + 1).padStart(2, '0')}</span>
          <h3>{t}</h3>
          <p>{d}</p>
        </R>
      ))}
    </div>
  </section>
);

const Expertise = () => {
  const [active, setActive] = useState(0);
  return (
    <section id="expertise" className="section">
      <SectionHead index="02" label="Expertise" />
      <R as="h2" className="h2">Disciplines I <em>practise</em></R>
      <ul className="rows">
        {expertise.map((e, i) => (
          <R as="li" key={e.n} d={i * 0.08}>
            <div className={`row ${active === i ? 'on' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} data-hover>
              <span className="mono">{e.n}</span>
              <h3>{e.title}</h3>
              <span className="mono stack">{e.stack}</span>
              <div className="row-wrap"><p className="row-text">{e.text}</p></div>
            </div>
          </R>
        ))}
      </ul>
    </section>
  );
};

const Experience = () => (
  <section id="experience" className="section">
    <SectionHead index="03" label="Experience" />
    <R as="h2" className="h2">A track record, <em>built steadily</em></R>
    <div className="timeline">
      {experience.map((x, i) => (
        <R key={x.org} d={0.1} className="xp">
          <div className="xp-meta mono"><span>{x.period}</span><span>{x.place}</span></div>
          <div className="xp-body">
            <h3>{x.role}</h3>
            <p className="xp-org">{x.org}</p>
            <ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <span className="xp-no mono">{String(i + 1).padStart(2, '0')}</span>
        </R>
      ))}
    </div>
  </section>
);

const Work = () => {
  const [idx, setIdx] = useState(0);
  const [show, setShow] = useState(false);
  const peek = useRef(null);
  const onMove = (e) => { if (peek.current) peek.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; };
  return (
    <section id="work" className="section" onMouseMove={onMove}>
      <SectionHead index="04" label="Selected work" />
      <R as="h2" className="h2">Things I&rsquo;ve <em>shipped</em></R>
      <ul className="work-list">
        {projects.map((p, i) => (
          <R as="li" key={p.title} d={i * 0.08}>
            <a href={p.url} target="_blank" rel="noreferrer" className="work-row" onMouseEnter={() => { setIdx(i); setShow(true); }} onMouseLeave={() => setShow(false)} data-hover>
              <span className="mono">{String(i + 1).padStart(2, '0')}</span>
              <h3>{p.title}</h3>
              <span className="mono tech">{p.tech}</span>
              <span className="mono year">{p.year}</span>
              <span className="arrow">↗</span>
            </a>
          </R>
        ))}
      </ul>
      <div ref={peek} className={`work-peek ${show ? 'show' : ''}`}>
        <div className="peek-in">
          <span className="mono">{projects[idx].tech}</span>
          <p>{projects[idx].desc}</p>
        </div>
      </div>
    </section>
  );
};

const Contact = () => {
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = `${f.get('message')}\n\n— ${f.get('name')} (${f.get('email')})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(f.get('subject'))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  return (
    <section id="contact" className="section contact">
      <SectionHead index="05" label="Contact" />
      <R as="h2" className="mega">Let&rsquo;s build something <em>enduring.</em></R>
      <R d={0.2}><Magnetic href={`mailto:${profile.email}`} className="mail">{profile.email}</Magnetic></R>
      <div className="contact-grid">
        <R className="contact-info">
          <div><span className="mono">Phone</span><p>{profile.phone}</p></div>
          <div><span className="mono">Based in</span><p>{profile.city}</p></div>
          <div><span className="mono">Elsewhere</span>
            <p>{profile.socials.slice(0, 2).map((s) => (<a key={s.label} href={s.url} target="_blank" rel="noreferrer" data-hover>{s.label} ↗</a>))}</p>
          </div>
        </R>
        <R as="form" className="form" onSubmit={submit} d={0.15}>
          <input name="name" placeholder="Your name" required />
          <input name="email" type="email" placeholder="Email address" required />
          <input name="subject" placeholder="Subject" required />
          <textarea name="message" placeholder="Tell me about your project" rows={4} required />
          <button className="btn" type="submit" data-hover>{sent ? 'Opening your mail app ✓' : 'Send message →'}</button>
        </R>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="footer">
    <div className="giant" aria-hidden>Kappa Jogarao</div>
    <div className="foot-row">
      <span className="mono">© {new Date().getFullYear()} {profile.name}</span>
      <span className="mono">Designed &amp; built with care</span>
      <a className="mono" href="#top" data-hover>Back to top ↑</a>
    </div>
  </footer>
);

export default function App() {
  const [phase, setPhase] = useState('load'); // load -> leave -> done
  const [city, setCity] = useState(() => window.location.hash === '#city');
  const openCity = () => { setCity(true); history.replaceState(null, '', '#city'); };
  const closeCity = () => { setCity(false); history.replaceState(null, '', window.location.pathname); };
  useEffect(() => {
    const a = setTimeout(() => setPhase('leave'), 3400);
    const b = setTimeout(() => setPhase('done'), 4700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.body.style.overflow = phase === 'done' && !city ? '' : 'hidden';
  }, [phase, city]);

  // scroll progress + parallax variables
  useEffect(() => {
    const root = document.documentElement;
    let raf;
    const upd = () => {
      const max = root.scrollHeight - innerHeight;
      root.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
      root.style.setProperty('--sy', Math.round(scrollY));
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); };
    upd();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  // reveal on scroll (once). Anything already above the fold stays revealed.
  useEffect(() => {
    if (phase === 'load') return;
    const els = [...document.querySelectorAll('.rv:not(.in)')];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [phase]);

  return (
    <>
      <Cursor />
      {phase !== 'done' && <Preloader leaving={phase === 'leave'} />}
      {city && phase !== 'load' && (
        <Suspense fallback={<div className="city-boot mono">Building the city…</div>}>
          <CityTour onClose={closeCity} />
        </Suspense>
      )}
      {phase !== 'load' && (
        <>
          <Nav onCity={openCity} />
          <main>
            <Hero />
            <Marquee />
            <Stats />
            <About />
            <Expertise />
            <Experience />
            <Work />
            <Contact />
          </main>
          <Footer />
        </>
      )}
    </>
  );
}
