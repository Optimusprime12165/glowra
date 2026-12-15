import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCTS } from "./assets.js";
const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);
export const FREE_SHIP = 999,
  SHIP = 49; // free shipping from this subtotal, else flat fee (placeholder rule)
const load = (k, d) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v == null ? d : v;
  } catch (e) {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
export function CartProvider({ children }) {
  const [lines, setLines] = useState(() => load("glowra_cart", []));
  const [order, setOrder] = useState(() => load("glowra_order", null));
  useEffect(() => {
    save("glowra_cart", lines);
  }, [lines]);
  const items = useMemo(
    () =>
      lines
        .map((l) => ({ ...PRODUCTS.find((p) => p.id === l.id), qty: l.qty }))
        .filter((i) => i.id),
    [lines],
  );
  const add = (k) => {
    const p = PRODUCTS.find((x) => x.id === k || x.n === k);
    if (!p) return;
    setLines((L) =>
      L.some((l) => l.id === p.id)
        ? L.map((l) =>
            l.id === p.id ? { ...l, qty: Math.min(10, l.qty + 1) } : l,
          )
        : [...L, { id: p.id, qty: 1 }],
    );
  };
  const setQty = (id, q) =>
    setLines((L) =>
      q <= 0
        ? L.filter((l) => l.id !== id)
        : L.map((l) => (l.id === id ? { ...l, qty: Math.min(10, q) } : l)),
    );
  const remove = (id) => setLines((L) => L.filter((l) => l.id !== id));
  const count = items.reduce((a, i) => a + i.qty, 0),
    subtotal = items.reduce((a, i) => a + i.qty * i.p, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : SHIP,
    total = subtotal + shipping;
  const place = (details) => {
    const o = {
      no: "GL" + Math.floor(100000 + Math.random() * 900000),
      date: new Date().toISOString(),
      items,
      subtotal,
      shipping,
      total,
      ...details,
    };
    setOrder(o);
    save("glowra_order", o);
    setLines([]);
    return o;
  };
  return (
    <Ctx.Provider
      value={{
        items,
        count,
        subtotal,
        shipping,
        total,
        order,
        add,
        setQty,
        remove,
        place,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
