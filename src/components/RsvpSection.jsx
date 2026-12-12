import React, { useState } from "react";
import { Mail, MessageCircle, Save } from "lucide-react";
import { STORAGE_KEY, WEDDING_CONFIG as wedding } from "../data/weddingConfig";
import { buildWhatsAppHref } from "../utils/helpers";
import { Reveal } from "./Stationery";

const choices = ["Joyfully Attending", "Attending Reception", "Sending Duas from Afar"];

function readResponses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved.filter(item => item && !item.id?.startsWith("seed-"));
  } catch {
    // Storage may be disabled in private browsing.
  }
  return [];
}

export default function RsvpSection({ guestName, selectedAttendance: attendance, setSelectedAttendance, onToast }) {
  const [name, setName] = useState(guestName);
  const [guestCount, setGuestCount] = useState("1");
  const [note, setNote] = useState("");
  const [responses, setResponses] = useState(readResponses);
  const [status, setStatus] = useState("");
  const attending = attendance !== choices[2];

  function respond(event) {
    event.preventDefault();
    const guest = name.trim();
    if (!guest) {
      setStatus("Please enter a name.");
      return;
    }
    if (event.nativeEvent.submitter?.value === "share") {
      const message = [
        `Assalamu Alaikum! My RSVP for ${wedding.groomName} and ${wedding.brideName} on ${wedding.dateLabel}.`,
        guest, attendance, attending && "Guests: " + guestCount, note.trim()
      ].filter(Boolean).join("\n");
      window.open(buildWhatsAppHref(wedding.whatsappNumber, message), "_blank", "noopener,noreferrer");
      return;
    }

    const entry = {
      id: "dua-" + Date.now(), name: guest, attendance,
      guestCount: attending ? guestCount : "0", note: note.trim()
    };
    const next = [entry, ...responses.filter(item => item.name !== guest)];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setResponses(next);
      setStatus("Saved on this device. Share via WhatsApp to let the family know.");
      onToast("Response saved on this device");
    } catch {
      setStatus("This browser couldn’t save your reply. You can still share it on WhatsApp.");
    }
  }

  return (
    <Reveal id="rsvp" icon={Mail} title="RSVP">
      <p>Will you join us?</p>
      <form onSubmit={respond} onChange={() => setStatus("")}>
        <label htmlFor="guest-name">Your name or family name</label>
        <input id="guest-name" required value={name} maxLength={80} autoComplete="name"
          onChange={e => setName(e.target.value)} />
        <label htmlFor="attendance">Your response</label>
        <select id="attendance" value={attendance} onChange={e => setSelectedAttendance(e.target.value)}>
          {choices.map(choice => <option key={choice}>{choice}</option>)}
        </select>
        {attending && <>
          <label htmlFor="guest-count">Guests including you</label>
          <select id="guest-count" value={guestCount} onChange={e => setGuestCount(e.target.value)}>
            {["1", "2", "3", "4", "5", "6+"].map(count => <option key={count}>{count}</option>)}
          </select>
        </>}
        <label htmlFor="dua-note">A dua or message (optional)</label>
        <textarea id="dua-note" value={note} onChange={e => setNote(e.target.value)} maxLength={320} rows="3" />
        <small>Choose the family’s chat on WhatsApp to send your reply. Saved responses stay on this device.</small>
        <div className="actions">
          <button className="action" type="submit" value="share">
            <MessageCircle size={16} /> Share via WhatsApp
          </button>
          <button className="quiet" type="submit" value="save">
            <Save size={15} /> Save on device
          </button>
        </div>
        <p role="status">{status}</p>
      </form>
      {responses.length > 0 && <details>
        <summary>Saved responses &amp; duas ({responses.length})</summary>
        {responses.map(item => <article key={item.id}>
          <h3>{item.name}</h3>
          <small>{item.attendance}{item.guestCount !== "0" && " · " + item.guestCount}</small>
          <p><i>{item.note}</i></p>
        </article>)}
      </details>}
    </Reveal>
  );
}
