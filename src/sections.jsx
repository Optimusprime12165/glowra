import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Img from "./Img.jsx";
import Glow3D from "./Glow3D.jsx";
import { IMG, RINGS, PRODUCTS } from "./assets.js";
import { BRAND, BRAND_UP } from "./brand.js";
const MOTION = "(prefers-reduced-motion: no-preference)";
const useGsap = (fn) => {
  const r = useRef();
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(r);
    mm.add(MOTION, fn);
    return () => mm.revert();
  }, []);
  return r;
};

export function Hero() {
  const r = useGsap(() => {
    gsap.from("[data-in]", {
      y: 46,
      opacity: 0,
      stagger: 0.09,
      duration: 1.1,
      ease: "power3.out",
      delay: 0.15,
    });
    gsap.from(".stage img,.stage .ph", {
      scale: 1.1,
      duration: 1.8,
      ease: "power2.out",
    });
    gsap.from(".ring", {
      scale: 0.4,
      opacity: 0,
      stagger: 0.2,
      duration: 0.9,
      delay: 0.9,
      ease: "back.out(2)",
    });
    [
      ["#n1", 100],
      ["#n2", 98],
      ["#n3", 40],
    ].forEach(([s, v]) => {
      const o = { v: 0 };
      gsap.to(o, {
        v,
        duration: 2.2,
        delay: 0.6,
        ease: "power2.out",
        onUpdate: () => {
          document.querySelector(s).textContent = Math.round(o.v);
        },
      });
    });
    gsap.to(".bar i", {
      width: "100%",
      duration: 2.2,
      delay: 0.6,
      ease: "power2.out",
    });
    gsap.to(".stage", {
      yPercent: 8,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });
  return (
    <header className="hero" id="top" ref={r}>
      <span className="chip" data-in>
        AI skin reading, 30 seconds
      </span>
      <h1 data-in>
        Your skin,<em>finally</em>
      </h1>
      <div className="stage">
        <Img src={IMG.hero} alt="Model portrait" eager />
        {RINGS.map((q, n) => (
          <div
            className={"ring" + (q.side === "l" ? " l" : "")}
            key={n}
            style={{ left: q.x + "%", top: q.y + "%" }}
          >
            <span>{q.l}</span>
          </div>
        ))}
      </div>
      <aside className="read" data-in>
        <h4>Reading complete</h4>
        <div className="big">
          <span id="n1">0</span>%
        </div>
        <div className="bar">
          <i />
        </div>
        <dl>
          <div>
            <dt>Scan accuracy</dt>
            <dd>
              <span id="n2">0</span>%
            </dd>
          </div>
          <div>
            <dt>Markers read</dt>
            <dd>
              <span id="n3">0</span>+
            </dd>
          </div>
          <div>
            <dt>Adaptive ritual</dt>
            <dd>14 days</dd>
          </div>
        </dl>
      </aside>
      <div className="hl" data-in>
        <p>
          {BRAND} reads your skin in thirty seconds and shows you what it is
          quietly asking for.
        </p>
        <a className="btn dark" href="#products">
          Scan my skin &rarr;
        </a>
        <div className="proof">
          <div className="av">
            <i style={{ background: "#C97B6E" }}>A</i>
            <i style={{ background: "#8C7F7A" }}>M</i>
            <i style={{ background: "#1A1414" }}>S</i>
          </div>
          <span>12,485 women reading their skin</span>
        </div>
      </div>
      <p className="huge" data-in>
        understood.
      </p>
    </header>
  );
}

const STEPS = [
  [
    "Read",
    "A thirty-second scan maps hydration, texture and calm.",
    "Cleanse gently",
  ],
  ["Adapt", "Your ritual shifts with sleep, seasons and stress.", "Hydrate"],
  ["Glow", "Small, gentle steps, tracked week by week.", "Breathe slower"],
];
export function Method() {
  const [s, setS] = useState(0);
  const r = useGsap(() => {
    gsap.from(".mt em", {
      filter: "blur(14px)",
      opacity: 0.2,
      duration: 1.3,
      scrollTrigger: { trigger: ".method", start: "top 60%" },
    });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".method",
        start: "top top",
        end: "+=260%",
        pin: true,
        scrub: true,
        onUpdate: (t) => setS(Math.min(2, Math.floor(t.progress * 3.2))),
      },
    });
    tl.fromTo(
      ".arch img,.arch .ph",
      { yPercent: -8, scale: 1.15 },
      { yPercent: 8, scale: 1.15, ease: "none" },
    );
  });
  return (
    <section className="method" id="method" ref={r}>
      <div className="mw">
        <div>
          <span className="eye">THE {BRAND_UP} METHOD</span>
          <h2 className="mt">
            Skin <em>Intelligence</em>
          </h2>
          <p className="lead">
            {BRAND} doesn&rsquo;t chase perfect. It watches, learns and adapts,
            reading the quiet changes in your skin and pointing to where a
            little care goes furthest.
          </p>
          <ol className="steps">
            {STEPS.map((x, n) => (
              <li key={n} className={n <= s ? "on" : ""}>
                <b>{x[0]}</b>
                <span>{x[1]}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="arch">
          <Img src={IMG.arch} alt="Model with hands on face" />
          <span className="mchip on" key={s}>
            {STEPS[s][2]}
          </span>
        </div>
      </div>
    </section>
  );
}

const WORDS = [
  [BRAND + " helps you"],
  ["pill", "#f2c9bc,#C97B6E"],
  [
    "read and care for your skin like never before. Insights shaped by dermatologists",
  ],
  ["pill", "#f6e7e1,#e9b5a6"],
  ["and gentle science, for your"],
  ["sf", "calmest,"],
  ["most"],
  ["sf", "luminous"],
  ["pill", "#C97B6E,#f1dcd3"],
  ["skin."],
];
export function Pledge() {
  const r = useGsap(() => {
    gsap.to(".pledge .w", {
      opacity: 1,
      stagger: 0.12,
      ease: "none",
      scrollTrigger: {
        trigger: ".pledge",
        start: "top top",
        end: "+=220%",
        pin: true,
        scrub: true,
      },
    });
  });
  return (
    <section className="pledge" ref={r}>
      <div className="pw">
        <span className="eye">OUR PROMISE</span>
        <p className="pbig">
          {WORDS.map((w, n) =>
            w[0] === "pill" ? (
              <span
                key={n}
                className="ph2 w"
                style={{ background: `linear-gradient(120deg,${w[1]})` }}
              />
            ) : (
              (w[0] === "sf" ? [w[1]] : w[0].split(" ")).map((t, k) => (
                <span
                  key={n + "-" + k}
                  className={"w" + (w[0] === "sf" ? " sf" : "")}
                >
                  {t}{" "}
                </span>
              ))
            ),
          ).flat()}
        </p>
        {["Loved", "Confident", "Radiant", "Dewy", "Calm"].map((m, n) => (
          <span key={m} className={"mood m" + n}>
            {m}
          </span>
        ))}
      </div>
    </section>
  );
}

export function Products({ onAdd }) {
  const r = useGsap(() => {
    gsap.utils
      .toArray(".pimg")
      .forEach((el) =>
        gsap.from(el, {
          clipPath: "inset(0 0 100% 0)",
          duration: 1.3,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 82%" },
        }),
      );
  });
  return (
    <div id="products" ref={r}>
      <Glow3D onAdd={onAdd} />
      <section className="shelf" id="shelf">
        <h2>
          The ritual, <em>one step at a time.</em>
        </h2>
        {PRODUCTS.map((p, n) => (
          <article key={p.id} className={"prow" + (n % 2 ? " rev" : "")}>
            <div className="pimg" style={{ background: p.bg }}>
              <Img src={IMG[p.id]} alt={p.n} />
            </div>
            <div className="ptx">
              <em style={{ color: p.ac }}>
                Step {n + 1}, {p.t.toLowerCase()}
              </em>
              <h3>{p.n}</h3>
              <p>{p.d}</p>
              <div className="buy">
                <b>
                  &#8377;{p.p}
                  <small>{p.u}</small>
                </b>
                <button className="btn dark" onClick={() => onAdd(p.n)}>
                  Add to bag
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export function Footer() {
  const [ok, setOk] = useState(false);
  return (
    <footer className="foot" id="contact">
      <div className="fnews">
        <h2>
          Skin notes, <em>once a month.</em>
        </h2>
        {ok ? (
          <p>Thank you. You are on the list.</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setOk(true);
            }}
          >
            <input
              type="email"
              required
              placeholder="Email address"
              aria-label="Email address"
            />
            <button className="btn dark">Subscribe</button>
          </form>
        )}
      </div>
      <div className="fbig">{BRAND}</div>
      <div className="fbot">
        <span>{BRAND} &copy; 2026</span>
        <nav>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Instagram</a>
          <a href="#">Pinterest</a>
        </nav>
      </div>
      <small>
        {BRAND} is a cosmetic range, not a medical device. Skin readings guide
        your routine and do not replace a dermatologist. Patch test before first
        use.
      </small>
    </footer>
  );
}
