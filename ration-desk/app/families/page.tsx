"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import { loadSavedData, saveDesk } from "../storage";

const STATUS_TEXT: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review — supervisor must check",
  not_eligible: "Not eligible",
};

type FormFields = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const EMPTY_FORM: FormFields = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

type Message = { kind: "ok" | "error"; text: string };

function familiesFrom(desk: RationDesk): Family[] {
  return (desk.getData() as { families: Family[] }).families;
}

export default function FamiliesPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<FormFields>(EMPTY_FORM);
  const [message, setMessage] = useState<Message | null>(null);

  // Read saved data only after the page is ready, to avoid a hydration error.
  useEffect(() => {
    const desk = createRationDesk(loadSavedData());
    deskRef.current = desk;
    setFamilies(familiesFrom(desk));
  }, []);

  function update(field: keyof FormFields, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) {
      return;
    }

    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: form.members === "" ? Number.NaN : Number(form.members),
      income: form.income === "" ? Number.NaN : Number(form.income),
    });

    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }

    setMessage({ kind: "ok", text: `Saved. Status: ${STATUS_TEXT[result.status]}.` });
    setFamilies(familiesFrom(desk));
    setForm({ ...EMPTY_FORM, area: form.area });
    saveDesk(desk);
  }

  return (
    <main>
      <h1>Families</h1>
      <p className="hint">
        Register a family once. The status is decided by the monthly income divided by the
        number of members.
      </p>

      <section className="card">
        <h2>Register a family</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Head of family
            <input
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Rashid Ali"
            />
          </label>

          <label>
            CNIC
            <input
              value={form.cnic}
              onChange={(event) => update("cnic", event.target.value)}
              placeholder="42101-1234567-1"
            />
          </label>

          <label>
            Phone
            <input
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="03001234567"
            />
          </label>

          <label>
            Area
            <select value={form.area} onChange={(event) => update("area", event.target.value)}>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>

          <label>
            Members
            <input
              type="number"
              min={1}
              max={20}
              value={form.members}
              onChange={(event) => update("members", event.target.value)}
              placeholder="4"
            />
          </label>

          <label>
            Monthly income (Rs)
            <input
              type="number"
              min={0}
              value={form.income}
              onChange={(event) => update("income", event.target.value)}
              placeholder="20000"
            />
          </label>

          <button type="submit">Register</button>
        </form>

        {message ? (
          <p className={message.kind === "ok" ? "message ok" : "message error"}>{message.text}</p>
        ) : null}
      </section>

      <section className="card">
        <h2>Families ({families.length})</h2>
        {families.length === 0 ? (
          <p className="hint">No families yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>CNIC</th>
                <th>Area</th>
                <th>Members</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {families.map((family) => (
                <tr key={family.cnic}>
                  <td>{family.name}</td>
                  <td>{maskCnic(family.cnic)}</td>
                  <td>{family.area}</td>
                  <td>{family.members}</td>
                  <td>
                    <span className={`status ${family.status}`}>{STATUS_TEXT[family.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
