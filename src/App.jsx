import React, { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import InvitationOpening from "./components/InvitationOpening";
import CalendarSection from "./components/CalendarSection";
import EventsSection from "./components/EventsSection";
import DuaSection from "./components/DuaSection";
import RsvpSection from "./components/RsvpSection";
import FinalScene from "./components/FinalScene";
import { Flourish, Reveal } from "./components/Stationery";
import WeddingBands from "./components/WeddingBands";
import { ambientAudio } from "./utils/audio";
import { getSanitizedGuestName } from "./utils/helpers";

export default function App() {
  const [guestName] = useState(getSanitizedGuestName);
  const [skip] = useState(() => new URLSearchParams(location.search).get("open") === "1");
  const [opened, setOpened] = useState(skip);
  const [edition, setEdition] = useState(0);
  const [sound, setSound] = useState(false);
  const [muted, setMuted] = useState(false);
  const [attendance, setAttendance] = useState("Joyfully Attending");
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.classList.toggle("opening-locked", !opened);
    if (!opened) window.scrollTo({top: 0, behavior: "instant"});
    return () => document.documentElement.classList.remove("opening-locked");
  }, [opened]);

  useEffect(() => () => {
    clearTimeout(toastTimer.current);
    ambientAudio.stop();
  }, []);

  const showToast = useCallback(message => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000);
  }, []);

  const start = useCallback(skipped => {
    if (skipped || muted || reducedMotion) return;
    ambientAudio.playSealChime();
    setSound(ambientAudio.start());
  }, [muted, reducedMotion]);

  const finish = useCallback(() => setOpened(true), []);
  function replay() {
    ambientAudio.stop();
    setSound(false);
    setOpened(false);
    setEdition(value => value + 1);
    history.replaceState(null, "", location.pathname + location.search);
  }

  function toggleAudio() {
    setMuted(sound);
    const playing = sound ? ambientAudio.stop() : ambientAudio.start();
    setSound(playing);
    if (!sound && !playing) showToast("Your browser couldn’t play the chimes.");
  }

  return (
    <MotionConfig reducedMotion="user">
      <main id="main-content">
        <InvitationOpening key={edition} guestName={guestName} reducedMotion={reducedMotion}
          initiallyOpen={skip && !edition} onStart={start} onOpened={finish} />

        <div className="keepsake" inert={opened ? undefined : ""}>
          {opened && (
            <button type="button" id="audio-toggle" aria-pressed={sound}
              aria-label={sound ? "Mute chimes" : "Play chimes"} onClick={toggleAudio}>
              {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
          )}
          <Reveal id="invitation" key={"intro" + edition}>
            <WeddingBands opened={opened} />
            {guestName && <h2>Dear {guestName},</h2>}
            <p className="letter">
              With the blessings of Allah and our families, we invite you to join us
              as we celebrate our Nikah. Your presence and duas would mean so much to us.
            </p>
            <Flourish />
          </Reveal>
          <CalendarSection key={edition} />
          <EventsSection onToast={showToast} onSelectReception={() => setAttendance("Attending Reception")} />
          <DuaSection />
          <RsvpSection guestName={guestName} selectedAttendance={attendance}
            setSelectedAttendance={setAttendance} onToast={showToast} />
          <FinalScene onReplayIntro={replay} onToast={showToast} />
          <div className="notice" role="status">{toast}</div>
        </div>
      </main>
    </MotionConfig>
  );
}
