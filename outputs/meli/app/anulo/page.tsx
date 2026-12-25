"use client";
import { useState } from "react";
import { api } from "../../lib/client";
export default function Cancel() {
  const [msg, set] = useState("");
  return (
    <main className="cancelPage">
      <section className="paper">
        <div className="engraving" />
        <a href="/">Restaurant Meli</a>
        <h2>Anulimi i rezervimit</h2>
        {msg || (
          <button
            className="btn"
            onClick={async () => {
              set("Duke anuluar…");
              try {
                await api("cancel", location.hash.slice(1));
                set("Rezervimi u anulua.");
              } catch (e) {
                set((e as Error).message);
              }
            }}
          >
            Konfirmo anulimin
          </button>
        )}
      </section>
    </main>
  );
}
