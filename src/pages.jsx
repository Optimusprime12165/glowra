import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Img from "./Img.jsx";
import { IMG } from "./assets.js";
import { useCart, FREE_SHIP } from "./cart.jsx";
const rs = (n) => "\u20B9" + n.toLocaleString("en-IN");
const PAY = { upi: "UPI", card: "Card", cod: "Cash on delivery" };

function Summary({ c, title = "Summary", hint = true, list, children }) {
  const left = FREE_SHIP - c.subtotal;
  return (
    <aside className="sum">
      <h2>{title}</h2>
      {list && (
        <ul className="mini">
          {list.map((i) => (
            <li key={i.id}>
              <span>
                {i.n} &times; {i.qty}
              </span>
              <b>{rs(i.p * i.qty)}</b>
            </li>
          ))}
        </ul>
      )}
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>{rs(c.subtotal)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{c.shipping ? rs(c.shipping) : "Free"}</dd>
        </div>
        <div className="tot">
          <dt>Total</dt>
          <dd>{rs(c.total)}</dd>
        </div>
      </dl>
      {hint && left > 0 && c.subtotal > 0 && (
        <p className="hint">Add {rs(left)} more for free shipping.</p>
      )}
      {children}
    </aside>
  );
}

export function Cart() {
  const c = useCart();
  if (!c.items.length)
    return (
      <main className="page empty">
        <h1>
          Your bag is <em>empty.</em>
        </h1>
        <p>Pick a step of the ritual to start.</p>
        <Link className="btn dark" to="/" state={{ scroll: "#shelf" }}>
          Shop products
        </Link>
      </main>
    );
  return (
    <main className="page">
      <h1>
        Your <em>bag</em>
      </h1>
      <div className="cwrap">
        <ul className="clist">
          {c.items.map((i) => (
            <li key={i.id}>
              <div className="cimg" style={{ background: i.bg }}>
                <Img src={IMG[i.id]} alt={i.n} />
              </div>
              <div>
                <h3>{i.n}</h3>
                <span className="mut">
                  {rs(i.p)} &middot; {i.u}
                </span>
                <div className="qty">
                  <button
                    aria-label={"Decrease " + i.n}
                    onClick={() => c.setQty(i.id, i.qty - 1)}
                  >
                    &minus;
                  </button>
                  <span>{i.qty}</span>
                  <button
                    aria-label={"Increase " + i.n}
                    onClick={() => c.setQty(i.id, i.qty + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="lt">
                <b>{rs(i.p * i.qty)}</b>
                <button className="lnk" onClick={() => c.remove(i.id)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <Summary c={c} title="Order summary">
          <Link className="btn dark wide" to="/checkout">
            Checkout
          </Link>
          <Link className="lnk c" to="/" state={{ scroll: "#shelf" }}>
            Continue shopping
          </Link>
        </Summary>
      </div>
    </main>
  );
}

export function Checkout() {
  const c = useCart(),
    nav = useNavigate(),
    done = useRef(false),
    [pay, setPay] = useState("upi");
  if (!c.items.length && !done.current) return <Navigate to="/cart" replace />;
  const submit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    done.current = true;
    c.place({
      customer: { name: f.name, email: f.email, phone: f.phone },
      address: { line: f.line, city: f.city, state: f.state, pin: f.pin },
      pay,
    });
    nav("/order-confirmed");
  };
  const F = ({ n, l, full, ...p }) => (
    <label className={"fld" + (full ? " full" : "")}>
      {l}
      <input name={n} required {...p} />
    </label>
  );
  return (
    <main className="page">
      <h1>
        Check<em>out</em>
      </h1>
      <div className="cwrap">
        <form id="co" onSubmit={submit}>
          <h2>Contact</h2>
          <div className="fgrid">
            <F n="name" l="Full name" autoComplete="name" full />
            <F n="email" l="Email" type="email" autoComplete="email" />
            <F
              n="phone"
              l="Phone (10 digits)"
              type="tel"
              pattern="[0-9]{10}"
              inputMode="numeric"
              autoComplete="tel"
            />
          </div>
          <h2>Delivery address</h2>
          <div className="fgrid">
            <F n="line" l="Address" autoComplete="street-address" full />
            <F n="city" l="City" autoComplete="address-level2" />
            <F n="state" l="State" autoComplete="address-level1" />
            <F
              n="pin"
              l="PIN code"
              pattern="[0-9]{6}"
              inputMode="numeric"
              autoComplete="postal-code"
            />
          </div>
          <h2>Payment</h2>
          <div className="pay">
            {Object.keys(PAY).map((k) => (
              <label key={k} className={pay === k ? "on" : ""}>
                <input
                  type="radio"
                  name="pay"
                  checked={pay === k}
                  onChange={() => setPay(k)}
                />
                {PAY[k]}
              </label>
            ))}
          </div>
          <p className="mut">
            Demo store: no payment is taken and nothing is charged.
          </p>
        </form>
        <Summary c={c} title="Your order" hint={false} list={c.items}>
          <button form="co" className="btn dark wide">
            Place order
          </button>
          <Link className="lnk c" to="/cart">
            Back to bag
          </Link>
        </Summary>
      </div>
    </main>
  );
}

export function OrderConfirmed() {
  const { order: o } = useCart();
  if (!o) return <Navigate to="/" replace />;
  const eta = new Date(
    new Date(o.date).getTime() + 5 * 864e5,
  ).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const first = (o.customer.name || "").split(" ")[0];
  return (
    <main className="page ok">
      <svg
        className="tick"
        viewBox="0 0 56 56"
        width="88"
        height="88"
        aria-hidden="true"
      >
        <circle
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="#C97B6E"
          strokeWidth="2"
        />
        <path
          d="M16 29l8 8 16-17"
          fill="none"
          stroke="#C97B6E"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <h1>
        Order <em>confirmed.</em>
      </h1>
      <p className="lead2">
        Thank you, {first}. Your order <b>{o.no}</b> is placed. Estimated
        delivery by {eta}.
      </p>
      <div className="ogrid">
        <div>
          <h2>Items</h2>
          <ul className="mini">
            {o.items.map((i) => (
              <li key={i.id}>
                <span>
                  {i.n} &times; {i.qty}
                </span>
                <b>{rs(i.p * i.qty)}</b>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Delivering to</h2>
          <p>
            {o.customer.name}
            <br />
            {o.address.line}
            <br />
            {o.address.city}, {o.address.state} {o.address.pin}
            <br />
            {o.customer.phone}
          </p>
          <h2>Payment</h2>
          <p>{PAY[o.pay]}</p>
        </div>
      </div>
      <Summary c={o} title="Total" hint={false} />
      <p className="mut">Demo store: this order was not charged or shipped.</p>
      <Link className="btn dark" to="/" state={{ scroll: "#shelf" }}>
        Continue shopping
      </Link>
    </main>
  );
}
