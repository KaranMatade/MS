import React, { useState } from "react";
import { ArrowUp, Copy, RotateCcw, Share2 } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "../data/weddingConfig";
import { buildGuestInviteUrl, buildWhatsAppHref, copyTextSafely } from "../utils/helpers";
import { Flourish, Reveal } from "./Stationery";

export default function FinalScene({ onReplayIntro, onToast }) {
  const [name, setName] = useState("");
  const url = buildGuestInviteUrl(name.trim());
  const canShareUrl = location.protocol.startsWith("http") && !["localhost", "127.0.0.1"].includes(location.hostname);
  const greeting = name.trim() ? "Assalamu Alaikum " + name.trim() + "," : "Assalamu Alaikum,";
  const invitation = [
    greeting,
    `Please join us for the Nikah of ${wedding.groomName} & ${wedding.brideName} on ${wedding.dateLabel} at ${wedding.venueAddress}.`,
    wedding.receptionLine,
    canShareUrl && url
  ].filter(Boolean).join("\n");

  async function copyLink() {
    const copied = await copyTextSafely(url);
    onToast(copied ? "Invitation link copied" : "Select the link below to copy it.");
  }

  return (
    <Reveal id="closing" as="footer">
      <Flourish />
      <p>With love and gratitude</p>
      <h2>{wedding.groomName.split(" ")[0]} &amp; {wedding.brideName.split(" ")[0]}</h2>
      <p>{wedding.dateLabel}</p>
      <div className="actions">
        <button className="action" id="replay-intro" onClick={onReplayIntro}>
          <RotateCcw size={16} /> Replay invitation
        </button>
        <a className="quiet" href="#main-content"><ArrowUp size={15} /> Back to top</a>
      </div>
      <details>
        <summary>Personalize an invitation</summary>
        <label htmlFor="host-guest-input">Guest or family name</label>
        <input id="host-guest-input" value={name} onChange={e => setName(e.target.value)} maxLength={70} />
        <a href={url}>{url}</a>
        {!canShareUrl && <small>This link works on this device only. WhatsApp will share the invitation text.</small>}
        <div className="actions">
          <button className="quiet" onClick={copyLink}><Copy size={16} /> Copy link</button>
          <a className="action" target="_blank" rel="noreferrer" href={buildWhatsAppHref("", invitation)}>
            <Share2 size={16} /> Share on WhatsApp
          </a>
        </div>
      </details>
    </Reveal>
  );
}
