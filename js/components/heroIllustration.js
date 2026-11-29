/**
 * Custom Educational Hero Illustration (SVG)
 * Depicts laptop with Pascal/HTML learning screen, ICT books, Logic Gate chip, and A-Grade badge.
 * Uses brand palette (#092B63, #FFFFFF, #FFC928) — zero fabricated photography.
 */

export function renderHeroIllustration() {
  return `
    <svg viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="IWA Digital Academy educational illustration with laptop, Pascal code, ICT books, and A grade badge">
      <defs>
        <linearGradient id="iwaBgGlow" x1="60" y1="40" x2="500" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1D52A6" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#061E47" stop-opacity="0.15"/>
        </linearGradient>
        <linearGradient id="iwaGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFE066"/>
          <stop offset="100%" stop-color="#FFC928"/>
        </linearGradient>
        <linearGradient id="iwaScreen" x1="115" y1="88" x2="435" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#071B3D"/>
          <stop offset="100%" stop-color="#0E3068"/>
        </linearGradient>
      </defs>

      <!-- Soft Halo Backdrop -->
      <circle cx="285" cy="220" r="185" fill="url(#iwaBgGlow)" />
      <circle cx="285" cy="220" r="145" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.5" stroke-dasharray="6 6" />

      <!-- Laptop Body -->
      <rect x="96" y="76" width="356" height="232" rx="18" fill="#0B224A" stroke="#3B6BB8" stroke-width="2.5"/>
      <rect x="110" y="90" width="328" height="202" rx="10" fill="url(#iwaScreen)"/>

      <!-- Laptop Top Bar -->
      <rect x="110" y="90" width="328" height="26" rx="10" fill="#133B7C"/>
      <circle cx="128" cy="103" r="4" fill="#FF6B6B"/>
      <circle cx="142" cy="103" r="4" fill="#FFC928"/>
      <circle cx="156" cy="103" r="4" fill="#34D399"/>
      <text x="200" y="107" fill="#DCE8FF" font-family="Poppins, sans-serif" font-size="10" font-weight="600">IWA Digital Academy — O/L ICT</text>

      <!-- Code & Learning Panel inside Screen (Pascal + Logic) -->
      <rect x="126" y="128" width="166" height="148" rx="8" fill="#061633" stroke="#234B8E" stroke-width="1"/>
      <text x="138" y="148" fill="#FFC928" font-family="monospace" font-size="11" font-weight="700">program UnlockA;</text>
      <text x="138" y="166" fill="#93C5FD" font-family="monospace" font-size="10">var grade: char;</text>
      <text x="138" y="184" fill="#E2E8F0" font-family="monospace" font-size="10">begin</text>
      <text x="148" y="202" fill="#6EE7B7" font-family="monospace" font-size="10">grade := 'A';</text>
      <text x="148" y="220" fill="#E2E8F0" font-family="monospace" font-size="10">writeln('IWA');</text>
      <text x="138" y="238" fill="#E2E8F0" font-family="monospace" font-size="10">end.</text>
      <!-- Run Button -->
      <rect x="138" y="250" width="66" height="18" rx="4" fill="#FFC928"/>
      <text x="150" y="262" fill="#041533" font-family="Poppins, sans-serif" font-size="9" font-weight="700">RUN CODE</text>

      <!-- Right Side of Screen: Lesson Video + Progress -->
      <rect x="304" y="128" width="120" height="74" rx="8" fill="#113C82" stroke="#2D62BA" stroke-width="1"/>
      <circle cx="364" cy="165" r="18" fill="#FFC928"/>
      <polygon points="359,156 359,174 374,165" fill="#041533"/>
      <text x="316" y="218" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="10" font-weight="600">Grade 10 &amp; 11 ICT</text>
      <text x="316" y="233" fill="#93C5FD" font-family="Poppins, sans-serif" font-size="9">Tamil Medium Units</text>
      <!-- Progress Bar -->
      <rect x="316" y="244" width="96" height="8" rx="4" fill="#08204A"/>
      <rect x="316" y="244" width="76" height="8" rx="4" fill="#FFC928"/>
      <text x="316" y="266" fill="#DCE8FF" font-family="Poppins, sans-serif" font-size="8.5">15 Syllabus Units</text>

      <!-- Laptop Base -->
      <path d="M62 308H486L468 330C465 334 460 336 454 336H94C88 336 83 334 80 330L62 308Z" fill="#CBD9F0"/>
      <rect x="234" y="313" width="80" height="6" rx="3" fill="#8FA8D1"/>

      <!-- Stacked ICT Books (Bottom Left) -->
      <g transform="translate(30, 294)">
        <!-- Bottom Book (Grade 11) -->
        <rect x="0" y="42" width="144" height="32" rx="6" fill="#092B63" stroke="#3B6BB8" stroke-width="1.5"/>
        <rect x="12" y="42" width="10" height="32" fill="#FFC928"/>
        <text x="32" y="62" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="10" font-weight="600">G11 ICT NOTES</text>
        <!-- Top Book (Grade 10) -->
        <rect x="12" y="12" width="136" height="30" rx="6" fill="#FFFFFF" stroke="#CBD9F0" stroke-width="1.5"/>
        <rect x="24" y="12" width="10" height="30" fill="#092B63"/>
        <text x="42" y="31" fill="#092B63" font-family="Poppins, sans-serif" font-size="10" font-weight="700">G10 ICT NOTES</text>
      </g>

      <!-- Floating A-Grade Achievement Card (Top Right) -->
      <g transform="translate(402, 34)">
        <rect x="0" y="0" width="128" height="82" rx="14" fill="#FFFFFF" stroke="#DCE5F2" stroke-width="1.5"/>
        <circle cx="34" cy="41" r="22" fill="url(#iwaGold)"/>
        <text x="34" y="49" text-anchor="middle" fill="#041533" font-family="Poppins, sans-serif" font-size="22" font-weight="700">A</text>
        <text x="64" y="35" fill="#092B63" font-family="Poppins, sans-serif" font-size="11" font-weight="700">O/L Goal</text>
        <text x="64" y="51" fill="#5C6F8C" font-family="Poppins, sans-serif" font-size="9.5">Unlock Your</text>
        <text x="64" y="63" fill="#5C6F8C" font-family="Poppins, sans-serif" font-size="9.5">ICT Grade</text>
      </g>

      <!-- Floating Logic Gate / Binary Card (Top Left) -->
      <g transform="translate(26, 62)">
        <rect x="0" y="0" width="104" height="66" rx="12" fill="#0D2C61" stroke="#3B6BB8" stroke-width="1.5"/>
        <text x="14" y="24" fill="#FFC928" font-family="monospace" font-size="11" font-weight="700">10110₂</text>
        <text x="14" y="42" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="9.5" font-weight="600">Logic Gates</text>
        <text x="14" y="56" fill="#93C5FD" font-family="Poppins, sans-serif" font-size="8.5">AND · OR · NOT</text>
      </g>

      <!-- Floating PDF / Past Paper Card (Bottom Right) -->
      <g transform="translate(408, 308)">
        <rect x="0" y="0" width="126" height="66" rx="12" fill="#FFFFFF" stroke="#DCE5F2" stroke-width="1.5"/>
        <rect x="12" y="14" width="34" height="38" rx="6" fill="#FFF8DC" stroke="#FFC928" stroke-width="1.5"/>
        <text x="29" y="37" text-anchor="middle" fill="#092B63" font-family="Poppins, sans-serif" font-size="10" font-weight="700">PDF</text>
        <text x="55" y="30" fill="#092B63" font-family="Poppins, sans-serif" font-size="10" font-weight="700">Tutorials</text>
        <text x="55" y="45" fill="#5C6F8C" font-family="Poppins, sans-serif" font-size="8.5">&amp; Past Papers</text>
      </g>
    </svg>
  `;
}
