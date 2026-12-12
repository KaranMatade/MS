import React, { useState } from "react";
import { Clock, Copy, MapPin, Navigation } from "lucide-react";
import { WEDDING_CONFIG as wedding } from "../data/weddingConfig";
import { copyTextSafely } from "../utils/helpers";
import { Reveal } from "./Stationery";

const locationQuery = encodeURIComponent(wedding.venueAddress);

export default function EventsSection({ onSelectReception, onToast }) {
  const [showMap, setShowMap] = useState(false);

  async function copyAddress() {
    const copied = await copyTextSafely(wedding.venueAddress);
    onToast(copied ? "Address copied" : "Select the address above to copy it.");
  }

  return (
    <>
      <Reveal id="events" title="Program Timeline" icon={Clock}>
        <p>{wedding.dateLabel}</p>
        <ol>
          <li>
            <h3>Nikah Ceremony</h3>
            {wedding.nikahTime && <p>{wedding.nikahTime}</p>}
            <a href="#venue">{wedding.venueName}</a>
          </li>
          <li>
            <h3>Reception</h3>
            <p>{wedding.receptionTime || "Following the Nikah"} at Our Residency</p>
            <a href="#rsvp" onClick={onSelectReception}>RSVP for the reception</a>
          </li>
        </ol>
      </Reveal>
      <Reveal id="venue" title="Venue" icon={MapPin}>
        <address>
          <h3>{wedding.venueName}</h3>
          {wedding.venueAddress.replace(wedding.venueName + ", ", "")}
        </address>
        <div className="actions">
          <a href={"https://www.google.com/maps/search/?api=1&query=" + locationQuery}
            className="action" rel="noreferrer" target="_blank">
            <Navigation size={15} /> View on Google Maps
          </a>
          <button className="quiet" onClick={copyAddress}><Copy size={15} /> Copy address</button>
        </div>
        <button className="map-switch" aria-expanded={showMap}
          onClick={() => {
            if (!showMap && !navigator.onLine) return onToast("Connect to the internet to load the map.");
            setShowMap(value => !value);
          }}>
          {showMap ? "Hide map" : "Show map here"}
        </button>
        {showMap && <iframe title={"Map of " + wedding.venueAddress}
          referrerPolicy="no-referrer-when-downgrade"
          src={"https://www.google.com/maps?q=" + locationQuery + "&output=embed"} />}
      </Reveal>
    </>
  );
}
