import { useEffect, useRef, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  Link,
} from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Hero, Method, Pledge, Products, Footer } from "./sections.jsx";
import { Cart, Checkout, OrderConfirmed } from "./pages.jsx";
import { useCart } from "./cart.jsx";
import { BRAND } from "./brand.js";
gsap.registerPlugin(ScrollTrigger);
const Home = ({ onAdd }) => (
  <main>
    <Hero />
    <Method />
    <Pledge />
    <Products onAdd={onAdd} />
  </main>
);
export default function App() {
  const cart = useCart(),
    loc = useLocation(),
    nav = useNavigate(),
    [msg, setMsg] = useState(""),
    cur = useRef(),
    tm = useRef(),
    R = useRef({});
  R.current = { path: loc.pathname, nav };
  useEffect(() => {
    const l = new Lenis({ lerp: 0.09 });
    window.__lenis = l;
    l.on("scroll", ScrollTrigger.update);
    const f = (t) => l.raf(t * 1000);
    gsap.ticker.add(f);
    gsap.ticker.lagSmoothing(0);
    // every in-page link (#products, #shelf ...) scrolls smoothly, or goes home first
    const click = (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]'),
        h = a && a.getAttribute("href");
      if (!h || h.length < 2) return;
      e.preventDefault();
      if (R.current.path === "/") l.scrollTo(h);
      else R.current.nav("/", { state: { scroll: h } });
    };
    document.addEventListener("click", click);
    let off = () => {};
    if (matchMedia("(pointer:fine)").matches) {
      const x = gsap.quickTo(cur.current, "x", { duration: 0.35 }),
        y = gsap.quickTo(cur.current, "y", { duration: 0.35 });
      const mv = (e) => {
          x(e.clientX);
          y(e.clientY);
        },
        ov = (e) =>
          cur.current.classList.toggle(
            "big",
            !!e.target.closest("a,button,canvas,input,label"),
          );
      addEventListener("mousemove", mv);
      addEventListener("mouseover", ov);
      off = () => {
        removeEventListener("mousemove", mv);
        removeEventListener("mouseover", ov);
      };
    }
    return () => {
      document.removeEventListener("click", click);
      gsap.ticker.remove(f);
      l.destroy();
      off();
    };
  }, []);
  useEffect(() => {
    const l = window.__lenis,
      t = loc.state && loc.state.scroll;
    let id;
    if (t) {
      id = setTimeout(() => {
        ScrollTrigger.refresh();
        l && l.scrollTo(t);
        nav("/", { replace: true, state: null });
      }, 250);
    } else {
      l && l.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
      if (loc.pathname === "/")
        id = setTimeout(() => ScrollTrigger.refresh(), 120);
    }
    return () => clearTimeout(id);
  }, [loc.pathname]);
  const add = (name) => {
    cart.add(name);
    setMsg(name + " added to your bag");
    clearTimeout(tm.current);
    tm.current = setTimeout(() => setMsg(""), 1800);
  };
  return (
    <>
      <div className="cursor" ref={cur} aria-hidden="true" />
      <nav className={"nav" + (loc.pathname === "/" ? "" : " solid")}>
        <div className="nl">
          <a href="#products">Ritual</a>
          <a href="#method">Your Skin</a>
          <a href="#shelf">Products</a>
          <a href="#contact">Journal</a>
        </div>
        <a className="logo" href="#top">
          <i />
          {BRAND}
        </a>
        <div className="nr">
          <a href="#contact">Contact</a>
          <Link className="btn dark" to="/cart">
            Bag<b>{cart.count}</b>
          </Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Home onAdd={add} />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmed" element={<OrderConfirmed />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
      <div className={"toast" + (msg ? " on" : "")} role="status">
        {msg}
      </div>
    </>
  );
}
