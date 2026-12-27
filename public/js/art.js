/* Little pictures so children who cannot read yet can find their song.
   Drawn in white and ink only, on top of the coloured key. */
(function (root) {
  const eyes = (x, y, g = 9) => `<g class="i"><circle cx="${x - g}" cy="${y}" r="3"/><circle cx="${x + g}" cy="${y}" r="3"/></g>`;
  const smile = (x, y, w = 6) => `<path class="l" d="M${x - w} ${y}q${w} ${w} ${w * 2} 0"/>`;
  const ART = {
    buns: `<g class="w"><circle cx="50" cy="34" r="22"/><circle cx="28" cy="66" r="22"/><circle cx="72" cy="66" r="22"/></g>
      <path class="l" d="M50 20v28M36 34h28M28 52v28M14 66h28M72 52v28M58 66h28"/>`,
    lisa: `<path class="l" d="M38 24q0-12 12-12t12 12"/><path class="w" d="M22 44q0-22 28-22t28 22v36q0 8-8 8H30q-8 0-8-8z"/>
      <path class="l" d="M32 88V66q0-6 6-6h24q6 0 6 6v22M44 70h12"/>${eyes(50, 40)}${smile(50, 46)}`,
    mary: `<path class="l" d="M36 72v16M46 74v14M60 74v14M70 72v16"/>
      <g class="w"><circle cx="34" cy="56" r="17"/><circle cx="48" cy="44" r="17"/><circle cx="66" cy="46" r="17"/><circle cx="74" cy="60" r="15"/><circle cx="52" cy="62" r="18"/></g>
      <path class="i" d="M12 42q0-14 14-14t14 14v8q0 14-14 14T12 50z"/><path class="i" d="M12 40l-7 8 8 2zM40 40l7 8-8 2z"/>
      <g class="w"><circle cx="21" cy="45" r="2.6"/><circle cx="31" cy="45" r="2.6"/><circle cx="20" cy="29" r="6"/><circle cx="28" cy="26" r="7"/><circle cx="34" cy="31" r="5"/></g>`,
    moon: `<path class="w" d="M58 12a38 38 0 1 0 28 56A32 32 0 0 1 58 12z"/><path class="l" d="M34 46q4 4 8 0M36 62q6 7 14 5"/>
      <path class="w" d="M80 20l3.5 7.500 8 1-6 5.500 1.600 8L80 38l-7.100 4 1.600-8-6-5.500 8-1z"/>`,
    twinkle: `<path class="w r" d="M50 12l11.500 24 26 3.500-19 18.200 4.700 26L50 71 26.800 83.700l4.700-26-19-18.200 26-3.500z"/>${eyes(50, 48)}${smile(50, 56)}`,
    bridge: `<path class="l" d="M8 58Q20 54 28 26M28 26Q50 62 72 26M72 26Q80 54 92 58"/><path class="w" d="M20 28l8-12 8 12v58H20zM64 28l8-12 8 12v58H64z"/>
      <path class="i" d="M6 58h88v8H6z"/><path class="l" d="M28 36v8M72 36v8M40 84q5-5 10 0t10 0"/>`,
    joy: `<path class="l" d="M50 6v11M50 83v11M6 50h11M83 50h11M19 19l8 8M73 73l8 8M81 19l-8 8M27 73l-8 8"/><circle class="w" cx="50" cy="50" r="26"/>${eyes(50, 46)}${smile(50, 55, 8)}`,
    jacques: `<path class="l" d="M30 82l-7 9M70 82l7 9M50 20v-8"/><g class="i"><path d="M14 36a15 15 0 0 1 24-16zM86 36a15 15 0 0 0-24-16z"/></g>
      <circle class="w" cx="50" cy="55" r="33"/><path class="l" d="M33 50q5 5 10 0M57 50q5 5 10 0M43 67q7 6 14 0"/>`,
    jingle: `<path class="l" d="M50 26Q40 10 28 18t22 8Q60 10 72 18t-22 8"/><g class="w"><circle cx="32" cy="58" r="23"/><circle cx="70" cy="66" r="21"/></g>
      <path class="l" d="M50 26L36 36M50 26l16 20M20 62h24M59 70h22"/><g class="i"><circle cx="32" cy="62" r="4.500"/><circle cx="70" cy="70" r="4.500"/></g><path class="l" d="M32 66v14M70 74v12"/>`,
    saints: `<path class="w" d="M66 42Q84 40 92 24v52Q84 60 66 58z"/><path class="l" d="M8 50h60M6 42v16M30 50v14q0 10 10 10h16q10 0 10-10V58"/><path class="l" d="M36 50V34M47 50V34M58 50V34"/><g class="w"><circle cx="36" cy="32" r="5.500"/><circle cx="47" cy="32" r="5.500"/><circle cx="58" cy="32" r="5.500"/></g>`,
    farm: `<path class="w r" d="M20 38l-2-22 22 10zM80 38l2-22-22 10z"/><circle class="w" cx="50" cy="54" r="34"/>${eyes(50, 46, 14)}
      <ellipse class="l" cx="50" cy="62" rx="14" ry="10"/><g class="i"><circle cx="45" cy="62" r="2.800"/><circle cx="55" cy="62" r="2.800"/></g>`,
    boat: `<path class="l" d="M50 60V12"/><path class="w r" d="M54 14q26 14 28 38H54zM46 24q-18 10-22 28h22z"/><path class="i" d="M12 60h76q-4 20-20 20H32Q16 80 12 60z"/><path class="l" d="M8 90q7-6 14 0t14 0 14 0 14 0 14 0 14 0"/>`,
    spider: `<path class="l" d="M50 0v34M30 48Q16 40 12 26M28 56Q12 54 6 46M28 64Q12 68 8 80M34 72Q22 80 22 94M70 48q14-8 18-22M72 56q16-2 22-10M72 64q16 4 20 16M66 72q12 8 12 22"/>
      <circle class="i" cx="50" cy="58" r="25"/><g class="w"><circle cx="41" cy="54" r="7"/><circle cx="59" cy="54" r="7"/></g>${eyes(50, 55, 8)}<path d="M43 68q7 6 14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    cake: `<path class="l" d="M50 38V24"/><path class="w" d="M50 6q9 9 0 16-9-7 0-16z"/><path class="w" d="M18 46q0-8 8-8h48q8 0 8 8v36H18z"/>
      <path class="l" d="M18 54q8 10 16 0 8 10 16 0 8 10 16 0 8 10 16 0"/><path class="i" d="M10 82h80v7H10z"/><g class="i"><circle cx="34" cy="72" r="3"/><circle cx="50" cy="72" r="3"/><circle cx="66" cy="72" r="3"/></g>`,
  };
  Object.assign(ART, {
    mikkel: `<path class="i" d="M14 44L10 10l28 16zM86 44l4-34-28 16z"/><path class="w" d="M50 90Q12 66 12 40q14-18 38-18t38 18q0 26-38 50z"/>${eyes(50, 46, 16)}<circle class="i" cx="50" cy="84" r="7"/><path class="l" d="M14 52q22-4 36 24 14-28 36-24"/>`,
    bae: `<g class="w"><circle cx="50" cy="22" r="17"/><circle cx="27" cy="32" r="16"/><circle cx="73" cy="32" r="16"/><circle cx="18" cy="54" r="15"/><circle cx="82" cy="54" r="15"/><circle cx="28" cy="76" r="15"/><circle cx="72" cy="76" r="15"/><circle cx="50" cy="83" r="14"/><circle cx="50" cy="54" r="30"/></g>
      <path class="i" d="M50 32q19 0 19 20 0 24-19 28-19-4-19-28 0-20 19-20zM30 44q-14-4-18 6 10 6 18 0zM70 44q14-4 18 6-10 6-18 0z"/><g class="w"><circle cx="42" cy="54" r="3.400"/><circle cx="58" cy="54" r="3.400"/></g><path d="M44 67q6 6 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    bjornen: `<g class="i"><circle cx="24" cy="34" r="13"/><circle cx="68" cy="30" r="13"/><ellipse cx="46" cy="58" rx="37" ry="33"/></g><ellipse class="w" cx="46" cy="68" rx="18" ry="14"/><path class="i" d="M39 61h14l-7 8z"/><path class="l" d="M46 68v6"/><path d="M23 50q5 5 11 0M58 50q5 5 11 0" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><path class="l" d="M80 6h14L80 22h14M76 28h8l-8 9h8"/>`,
    kjole: `<path class="w" d="M34 10h8q8 12 16 0h8l8 18-12 6v10l24 40q-36 12-72 0l24-40V34l-12-6z"/><path class="i" d="M37 44h26v7H37z"/><g class="i"><circle cx="34" cy="74" r="3.600"/><circle cx="50" cy="66" r="3.600"/><circle cx="50" cy="82" r="3.600"/><circle cx="66" cy="74" r="3.600"/></g>`,
    hjulene: `<path class="w" d="M16 20h68q10 0 10 10v44H6V30q0-10 10-10z"/><path class="i" d="M14 32h16v16H14zM35 32h16v16H35zM56 32h12v34H56zM73 32h14v16H73z"/><g class="i"><circle cx="26" cy="76" r="12"/><circle cx="74" cy="76" r="12"/></g><g class="w"><circle cx="26" cy="76" r="5"/><circle cx="74" cy="76" r="5"/></g><path class="l" d="M12 57h36"/>`,
    enebaer: `<path class="i" d="M46 76h8v16h-8z"/><path class="w" d="M50 6q16 12 14 24 12 6 10 20 12 8 6 22-14 12-30 8-16 4-30-8-6-14 6-22-2-14 10-20-2-12 14-24z"/><g class="i"><circle cx="50" cy="30" r="4.500"/><circle cx="38" cy="46" r="4.500"/><circle cx="60" cy="50" r="4.500"/><circle cx="46" cy="64" r="4.500"/><circle cx="70" cy="66" r="4.500"/><circle cx="30" cy="66" r="4.500"/></g>`,
    glad: `<circle class="w" cx="50" cy="42" r="32"/>${eyes(50, 36, 12)}<path class="i" d="M34 46h32q-2 17-16 17T34 46z"/><g class="w"><path d="M22 66q-10 4-8 14t16 12l20-8-8-14z"/><path d="M78 66q10 4 8 14T70 92l-20-8 8-14z"/></g><path class="l" d="M50 70v18M26 74l16 6M74 74l-16 6M10 60l-6-6M90 60l6-6M6 72H0M94 72h6"/>`,
    paal: `<path class="i" d="M40 18q-6-14 4-10 2-8 8 0 8-6 8 4 4 6-4 8zM42 82h5v12h-9zM56 82h5l4 12h-9z"/><path class="w" d="M50 14q16 0 16 18 0 10 8 12 10 0 16-12 8 28-8 44-14 12-34 10-24-4-24-28Q32 14 50 14z"/><path class="i" d="M33 30l-13 6 13 6z"/><circle class="i" cx="45" cy="29" r="3.200"/><path class="l" d="M50 58q14 10 26-2M34 44q-4 8 2 10"/>`,
    fiske: `<path class="w r" d="M68 50l24-20v40z"/><ellipse class="w" cx="42" cy="50" rx="35" ry="25"/><circle class="i" cx="26" cy="44" r="4"/><path class="l" d="M12 56q7 5 13 1M46 36q9 14 0 28M59 40q6 10 0 20M8 88q7-6 14 0t14 0 14 0 14 0 14 0 14 0"/>`,
    per: `<g transform="rotate(38 50 50)"><path class="w" d="M50 36q17-2 17 12 0 7-6 10 10 4 10 17 0 17-21 17T29 75q0-13 10-17-6-3-6-10 0-14 17-12z"/><path class="i" d="M46 2h8v52h-8zM43 0h14v8H43zM44 80h12v9H44z"/><path class="l" d="M39 64q-4 5 0 10M61 64q4 5 0 10"/></g><path class="l" d="M8 74L70 92"/>`,
    kjerringa: `<path class="l" d="M84 92V26q0-10-9-10-7 0-7 7"/><path class="i" d="M42 8q24 0 25 28 1 10 5 16H12q5-8 5-16Q18 8 42 8z"/><circle class="w" cx="42" cy="36" r="17"/>${eyes(42, 34, 7)}${smile(42, 41, 5)}<path class="w" d="M20 54h44l14 8-3 7-13-4 6 27H16z"/><path class="i" d="M20 54h44L42 74z"/>`,
    julekveld: `<path class="l" d="M50 40V30"/><path class="w" d="M50 4q12 13 0 26-12-13 0-26z"/><path class="w" d="M38 40h24v40H38z"/><path class="l" d="M38 50q5 9 9 0t8 4 7-4"/><path class="i" d="M20 80h60v10H20zM18 72q10-14 22 4-14 8-22-4zM82 72q-10-14-22 4 14 8 22-4z"/><path class="l" d="M26 18l5 4M74 18l-5 4M20 36h7M80 36h-7"/>`,
    gladejul: `<path class="i" d="M50 34q-26 8-32 54h64q-6-46-32-54z"/><path class="w" d="M44 46Q20 20 4 36q0 22 34 28zM56 46q24-26 40-10 0 22-34 28z"/><circle class="w" cx="50" cy="34" r="16"/>${eyes(50, 33, 6)}${smile(50, 39, 5)}<ellipse class="l" cx="50" cy="9" rx="15" ry="4.500"/>`,
    ojul: `<path class="i" d="M44 82h12v12H44z"/><path class="w r" d="M50 18l16 20h-8l16 20h-8l16 22H18l16-22h-8l16-20h-8z"/><path class="i" d="M50 2l3 7 8 .6-6 5 2 8-7-4-7 4 2-8-6-5 8-.6z"/><g class="i"><circle cx="46" cy="40" r="4"/><circle cx="58" cy="54" r="4"/><circle cx="40" cy="62" r="4"/><circle cx="62" cy="74" r="4"/><circle cx="34" cy="75" r="4"/></g>`,
  });
  root.SONG_ART = Object.keys(ART);
  root.songArt = (id) => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${ART[id] || ART.twinkle}</svg>`;
})(globalThis);
