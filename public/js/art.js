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
  root.songArt = (id) => `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${ART[id]}</svg>`;
})(globalThis);
