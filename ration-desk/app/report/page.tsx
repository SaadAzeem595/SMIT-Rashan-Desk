"use client";

import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  maskCnic,
  type Family,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import { buildReportCsv } from "../report-csv";
import { ITEM_LABELS, UNITS } from "../items";
import { loadSavedData } from "../storage";

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function ReportPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [notServed, setNotServed] = useState<Family[]>([]);

  // Read saved data and the current month after the page is ready.
  useEffect(() => {
    deskRef.current = createRationDesk(loadSavedData());
    setMonth(currentMonth());
  }, []);

  // Build the report again whenever the chosen month changes.
  useEffect(() => {
    const desk = deskRef.current;
    if (!desk || !month) {
      return;
    }

    const next = desk.getMonthlyReport(month);
    setReport(next);

    const families = (desk.getData() as { families: Family[] }).families;
    const byCnic = new Map(families.map((family) => [family.cnic, family]));
    setNotServed(
      next.notServed
        .map((cnic) => byCnic.get(cnic))
        .filter((family): family is Family => family !== undefined),
    );
  }, [month]);

  function downloadCsv() {
    if (!report) {
      return;
    }

    const csv = buildReportCsv(report, notServed);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1>Monthly report</h1>
      <p className="hint">
        Rations are counted by the date they were given. Another month&apos;s rations are not
        counted.
      </p>

      <section className="card">
        <div className="form-grid">
          <label>
            Month
            <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          </label>
          <button type="button" onClick={downloadCsv} disabled={!report}>
            Download CSV
          </button>
        </div>
      </section>

      {report ? (
        <>
          <section className="card">
            <h2>Families served</h2>
            <p className="big-number">{report.familiesServed}</p>
          </section>

          <section className="card">
            <h2>Served by area</h2>
            <table>
              <thead>
                <tr>
                  <th>Area</th>
                  <th>Families</th>
                </tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td>{area}</td>
                    <td>{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="card">
            <h2>Stock used</h2>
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
                    <td>{report.stockUsed[item]}</td>
                    <td>{UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="card">
            <h2>Eligible families not served ({notServed.length})</h2>
            {notServed.length === 0 ? (
              <p className="hint">Every eligible family got ration this month.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>CNIC</th>
                    <th>Area</th>
                  </tr>
                </thead>
                <tbody>
                  {notServed.map((family) => (
                    <tr key={family.cnic}>
                      <td>{family.name}</td>
                      <td>{maskCnic(family.cnic)}</td>
                      <td>{family.area}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      ) : (
        <p className="hint">Loading the report…</p>
      )}
    </main>
  );
}
