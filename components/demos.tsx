"use client";

import { useState } from "react";
import { useLang, rp } from "@/lib/i18n";
import SmartClassDemo from "./SmartClassDemo";

/* Semua demo memakai data dummy dan tidak disimpan. */

function Stepper({ label, price, q, onChange }: { label: string; price: number; q: number; onChange: (d: number) => void }) {
  return (
    <div className="dr">
      <span>
        {label}
        <small className="block text-mut">{rp(price)}</small>
      </span>
      <span className="flex items-center gap-2">
        <button className="sq" onClick={() => onChange(-1)} aria-label="-">−</button>
        {q}
        <button className="sq" onClick={() => onChange(1)} aria-label="+">+</button>
      </span>
    </div>
  );
}

const KASIR = [15000, 12000, 4000, 10000];

export function DemoKasir() {
  const { t } = useLang();
  const d = t.demo;
  const [q, setQ] = useState([0, 0, 0, 0]);
  const [omzet, setOmzet] = useState(0);
  const [trx, setTrx] = useState(0);
  const tot = q.reduce((s, n, i) => s + n * KASIR[i], 0);
  const change = (i: number, x: number) => setQ(q.map((v, j) => (j === i ? Math.max(0, v + x) : v)));

  return (
    <div>
      {d.kasirItems.map((n, i) => (
        <Stepper key={i} label={n} price={KASIR[i]} q={q[i]} onChange={(x) => change(i, x)} />
      ))}
      <div className="dr">
        <b>{d.total} {rp(tot)}</b>
        <button
          className="btn btn-fill btn-sm"
          onClick={() => {
            if (tot > 0) {
              setOmzet(omzet + tot);
              setTrx(trx + 1);
              setQ([0, 0, 0, 0]);
            }
          }}
        >
          {d.pay}
        </button>
      </div>
      <div className="kpi">
        <div><small className="text-mut">{d.revToday}</small><b className="block">{rp(omzet)}</b></div>
        <div><small className="text-mut">{d.trx}</small><b className="block">{trx}</b></div>
      </div>
      <p className="note">{d.kasirNote}</p>
    </div>
  );
}

const GF = [22000, 18000, 6000];

export function DemoGofood() {
  const { t } = useLang();
  const d = t.demo;
  const [q, setQ] = useState([0, 0, 0]);
  const [order, setOrder] = useState<{ t: number; s: number } | null>(null);
  const [admin, setAdmin] = useState(false);
  const tot = q.reduce((s, n, i) => s + n * GF[i], 0);
  const change = (i: number, x: number) => setQ(q.map((v, j) => (j === i ? Math.max(0, v + x) : v)));

  const tracker = order && (
    <div>
      <p><b>{d.total} {rp(order.t)}</b>, {d.courier}</p>
      {d.steps.map((x, i) => (
        <div key={i} className="dr"><span>{i <= order.s ? "✓" : "○"} {x}</span></div>
      ))}
    </div>
  );

  return (
    <div>
      <div className="seg">
        <button className={`btn btn-sm ${!admin ? "btn-on" : ""}`} onClick={() => setAdmin(false)}>{d.customer}</button>
        <button className={`btn btn-sm ${admin ? "btn-on" : ""}`} onClick={() => setAdmin(true)}>{d.adminCourier}</button>
      </div>

      {!admin &&
        (order ? (
          <>
            {tracker}
            {order.s === 4 ? (
              <button className="btn btn-fill btn-sm mt-3" onClick={() => setOrder(null)}>{d.orderAgain}</button>
            ) : (
              <p className="note">{d.statusNote}</p>
            )}
          </>
        ) : (
          <>
            {d.gfItems.map((n, i) => (
              <Stepper key={i} label={n} price={GF[i]} q={q[i]} onChange={(x) => change(i, x)} />
            ))}
            <div className="dr">
              <b>{d.total} {rp(tot)}</b>
              <button
                className="btn btn-fill btn-sm"
                onClick={() => {
                  if (tot > 0) {
                    setOrder({ t: tot, s: 0 });
                    setQ([0, 0, 0]);
                  }
                }}
              >
                {d.orderNow}
              </button>
            </div>
          </>
        ))}

      {admin &&
        (order ? (
          <>
            {tracker}
            {order.s < 4 ? (
              <button className="btn btn-fill btn-sm mt-3" onClick={() => setOrder({ ...order, s: order.s + 1 })}>{d.advance}</button>
            ) : (
              <p className="mt-3 font-medium text-[#2563EB]">{d.done}</p>
            )}
          </>
        ) : (
          <p className="note">{d.noOrder}</p>
        ))}
    </div>
  );
}

export function DemoSmartClass() {
  return <SmartClassDemo />;
}
