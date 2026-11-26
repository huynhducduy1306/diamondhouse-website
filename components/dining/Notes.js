import { notes } from "./data";

export default function Notes() {
  return (
    <section className="dn-notes-wrap">
      <div className="section-inner">
        <div className="amen-grid dn-notes">
          {notes.map((n) => (
            <div className="amen-cell" key={n.title}>
              <h3>{n.title}</h3>
              <p>{n.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
