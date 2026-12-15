"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type Family,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import { ITEM_LABELS, UNITS } from "../items";
import { loadSavedData, saveDesk } from "../storage";

const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

type Slip = {
  slip: string;
  package: Record<Item, number>;
  size: "small" | "large";
};

type Message = { kind: "ok" | "error"; text: string };

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function DistributionPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Slip | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  // Read saved data and today's date only after the page is ready.
  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    deskRef.current = desk;
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setDate(today());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) {
      return;
    }

    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setSlip(null);
      setFamily(null);
      setMessage({ kind: "error", text: result.error });
      return;
    }

    const served = desk.getFamily(cnic) ?? null;
    const size = served ? desk.getPackage(served.members).size : "small";
    setSlip({ slip: result.slip, package: result.package, size });
    setFamily(served);
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setMessage({ kind: "ok", text: "Ration given. Give the family this slip." });
    saveDesk(desk);
  }

  return (
    <main>
      <h1>Distribution day</h1>
      <p className="hint">
        Enter the CNIC and the date. Only eligible families get one ration in a calendar month.
      </p>

      <section className="card">
        <h2>Give ration</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            CNIC
            <input
              value={cnic}
              onChange={(event) => setCnic(event.target.value)}
              placeholder="42101-1234567-1"
            />
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>

          <button type="submit">Give ration</button>
        </form>

        {message ? (
          <p className={message.kind === "ok" ? "message ok" : "message error"}>{message.text}</p>
        ) : null}
      </section>

      {slip && family ? (
        <section className="card slip">
          <h2>Slip</h2>
          <p className="slip-number">{slip.slip}</p>
          <p className="slip-details">
            {family.name} · {maskCnic(family.cnic)} · {family.area} · {date} ·{" "}
            {slip.size === "small" ? "Small" : "Large"} package
          </p>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>
                    {slip.package[item]} {UNITS[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="card">
        <h2>Current stock</h2>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Amount</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((item) => (
              <tr key={item}>
                <td>{ITEM_LABELS[item]}</td>
                <td>{stock[item]}</td>
                <td>{UNITS[item]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {lowItems.length > 0 ? (
          <p className="message error">
            Running low: {lowItems.map((item) => ITEM_LABELS[item]).join(", ")}.
          </p>
        ) : (
          <p className="message ok">No item is running low.</p>
        )}
      </section>
    </main>
  );
}
