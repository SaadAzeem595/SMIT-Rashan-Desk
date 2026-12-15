import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p className="hint">Monthly ration for families at a welfare desk in Karachi.</p>

      <section className="card">
        <h2>What would you like to do?</h2>
        <ul className="page-list">
          <li>
            <Link href="/families">
              <strong>Families</strong>
              <span>Register a family and see if it is eligible.</span>
            </Link>
          </li>
          <li>
            <Link href="/stock">
              <strong>Stock</strong>
              <span>Add the stock that arrives and see what is running low.</span>
            </Link>
          </li>
          <li>
            <Link href="/distribution">
              <strong>Distribution day</strong>
              <span>Give a family its monthly ration and print a slip.</span>
            </Link>
          </li>
          <li>
            <Link href="/report">
              <strong>Monthly report</strong>
              <span>See who was served, by area and by stock used, and download the CSV.</span>
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
