"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ITEMS,
  createRationDesk,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";
import { loadSavedData, saveDesk } from "../storage";
import { ITEM_LABELS, UNITS } from "../items";

const EMPTY_STOCK: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };

const SMALL_PACKAGE = createRationDesk().getPackage(4);
const LARGE_PACKAGE = createRationDesk().getPackage(5);

type Message = { kind: "ok" | "error"; text: string };

export default function StockPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number>>(EMPTY_STOCK);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  // Read saved data only after the page is ready, to avoid a hydration error.
  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    deskRef.current = desk;
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) {
      return;
    }

    const amount = quantity === "" ? Number.NaN : Number(quantity);
    const result = desk.addStock(item, amount);

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }

    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setMessage({
      kind: "ok",
      text: `Added ${amount} ${UNITS[item]} of ${ITEM_LABELS[item].toLowerCase()}.`,
    });
    setQuantity("");
    saveDesk(desk);
  }

  return (
    <main>
      <h1>Stock</h1>
      <p className="hint">
        Add stock when it arrives. An item is running low when it is below the Large package
        amount.
      </p>

      <section className="card">
        <h2>Add stock</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Item
            <select value={item} onChange={(event) => setItem(event.target.value as Item)}>
              {ITEMS.map((name) => (
                <option key={name} value={name}>
                  {ITEM_LABELS[name]} ({UNITS[name]})
                </option>
              ))}
            </select>
          </label>

          <label>
            Quantity
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="50"
            />
          </label>

          <button type="submit">Add stock</button>
        </form>

        {message ? (
          <p className={message.kind === "ok" ? "message ok" : "message error"}>{message.text}</p>
        ) : null}
      </section>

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
            {ITEMS.map((name) => (
              <tr key={name}>
                <td>{ITEM_LABELS[name]}</td>
                <td>{stock[name]}</td>
                <td>{UNITS[name]}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {lowItems.length > 0 ? (
          <p className="message error">
            Running low: {lowItems.map((name) => ITEM_LABELS[name]).join(", ")}. Buy more before
            the next distribution.
          </p>
        ) : (
          <p className="message ok">No item is running low.</p>
        )}
      </section>

      <section className="card">
        <h2>The two packages</h2>
        <div className="package-tables">
          {[SMALL_PACKAGE, LARGE_PACKAGE].map((pack) => (
            <div key={pack.size}>
              <h3>{pack.size === "small" ? "Small (1 to 4 members)" : "Large (5 or more members)"}</h3>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((name) => (
                    <tr key={name}>
                      <td>{ITEM_LABELS[name]}</td>
                      <td>
                        {pack.items[name]} {UNITS[name]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
