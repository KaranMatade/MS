import React from "react";
import { Reveal } from "./Stationery";

export default function DuaSection() {
  return (
    <Reveal id="dua" title="A Nikah Dua">
      <p lang="ar" dir="rtl">
        بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
      </p>
      <p><i>Barakallahu lakuma wa baraka &lsquo;alaykuma wa jama&lsquo;a baynakuma fi khayr</i></p>
      <p>“May Allah bless you both, shower His blessings upon you, and unite you both in goodness.”</p>
      <small>Sunan Abi Dawud</small>
    </Reveal>
  );
}
