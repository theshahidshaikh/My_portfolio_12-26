// Tapered ink silhouettes, revealed along their brush direction. No raster assets.
export function mountIntroBlossoms(container) {
  const branches = [
    [0, 'M-60 289Q28 276 62 241T119 180Q152 168 179 131T247 80', 'M-60 279L-16 281 13 276 32 264 47 262 58 241 72 229 94 214 108 187 116 177 140 169 153 158 170 144 177 128 193 119 218 106 247 79 231 99 219 113 198 125 184 137 175 152 159 168 145 175 125 184 113 208 103 225 78 240 68 254 52 268 36 276 13 287-16 300-60 304Z'],
    [.19, 'M62 242Q82 266 91 278T128 300L145 343', 'M58 241L67 241 81 258 86 273 98 282 113 285 131 299 135 317 146 344 141 331 130 317 126 303 111 292 95 289 84 281 78 265Z'],
    [.3, 'M98 220L91 190 103 164 102 126', 'M94 221L88 201 88 187 99 163 101 126 105 148 105 165 95 188 97 205 102 217Z'],
    [.42, 'M151 166L179 187 211 181 249 202', 'M148 165L154 163 169 176 181 183 211 179 230 188 250 202 227 192 211 184 181 190 166 181Z'],
    [.56, 'M179 132L176 105 191 73 184 46', 'M176 136L173 106 184 83 189 72 184 46 193 66 193 75 180 105 182 130Z'],
    [.67, 'M213 112L231 125 264 124 289 138', 'M210 113L215 109 233 123 264 122 289 138 263 126 232 128Z'],
    [.5, 'M92 278L79 305 82 329', 'M90 275L94 279 82 306 83 331 78 308 78 303Z'],
    [.63, 'M103 164L124 153 137 130', 'M101 164L105 161 123 152 138 129 128 153 119 158 103 168Z'],
    [.73, 'M211 182L221 160 220 139', 'M209 184L212 179 219 160 220 139 223 161 214 184Z'],
    [.8, 'M130 304L157 310 179 298', 'M127 302L132 302 157 308 179 298 160 312 153 312 131 307Z'],
    [.82, 'M231 124L240 145 255 153', 'M229 123L233 124 242 144 255 153 239 146Z'],
    [.45, 'M91 190L67 177 49 149', 'M92 187L94 192 78 185 65 180 56 166 49 149 60 164 69 175Z'],
    [.5, 'M119 180L134 202 129 229', 'M117 183L120 178 136 201 136 207 129 229 132 204 125 194Z'],
    [.85, 'M231 125L259 105 282 99', 'M229 125L233 122 258 103 282 99 260 107 245 118 233 128Z'],
    [.7, 'M91 278L108 266 119 244', 'M89 277L105 265 119 244 113 264 108 270 94 281Z'],
    [.74, 'M179 187L184 212 198 230', 'M177 187L181 188 186 211 198 230 182 214Z']
  ];
  // Small, asymmetric clusters: pale petals, deeper rose centres, a few closed buds.
  const flowers = [
    [100,126,.87,-18,.94],[91,139,.58,23,1],[112,141,.7,52,1.02],
    [135,130,.84,12,1.1],[142,119,.5,-12,1.15],[125,147,.62,37,1.08],
    [183,46,.83,-8,1.14],[195,56,.67,31,1.19],[178,66,.57,68,1.21],
    [244,82,.9,20,.92],[257,75,.55,-27,.99],[237,95,.63,45,1.02],
    [287,138,.77,42,1.25],[273,132,.59,-8,1.19],
    [220,139,.82,-32,1.25],[211,151,.55,12,1.28],
    [250,201,.85,15,1.04],[259,212,.52,48,1.12],[238,205,.65,-24,1.12],
    [178,297,.77,-17,1.34],[167,307,.57,27,1.38],
    [145,341,.83,28,1.05],[135,329,.57,-18,1.1],
    [82,329,.7,-5,1.1],[75,314,.46,35,1.15],
    [151,168,.58,16,.85],[161,177,.47,-26,.91],
    [65,242,.54,39,.7],[77,252,.42,-10,.78],
    [49,149,.78,-20,1.03],[59,159,.54,41,1.1],[40,156,.48,18,1.14],
    [129,229,.83,26,1.15],[138,220,.55,-12,1.2],[120,237,.58,45,1.24],
    [282,99,.78,17,1.42],[271,109,.55,-27,1.46],[294,95,.48,38,1.49],
    [119,244,.74,-9,1.3],[111,254,.54,21,1.35],[127,251,.47,53,1.39],
    [198,230,.82,32,1.34],[186,226,.54,-18,1.4],[204,241,.57,14,1.45]
  ];
  container.innerHTML=['left','right'].map((side,index)=>{
    const id=`sakura-${side}`;
    return `<svg class="intro-sprig sprig-${side}" viewBox="-24 -24 368 418" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <filter id="${id}-ink" x="-14%" y="-14%" width="128%" height="128%">
          <feTurbulence type="fractalNoise" baseFrequency=".035 .18" numOctaves="3" seed="${index+7}" result="bark-grain"/>
          <feDisplacementMap in="SourceGraphic" in2="bark-grain" scale=".9" xChannelSelector="R" yChannelSelector="G" result="rough-bough"/>
          <feColorMatrix in="bark-grain" type="matrix" values=".34 0 0 0 .18  .34 0 0 0 .13  .34 0 0 0 .16  0 0 0 .46 0" result="tonal-grain"/>
          <feComposite in="tonal-grain" in2="rough-bough" operator="in" result="bark-texture"/>
          <feBlend in="rough-bough" in2="bark-texture" mode="multiply" result="textured-bough"/>
          <feDropShadow in="textured-bough" dx="0" dy="5" stdDeviation="5" flood-color="#55434d" flood-opacity=".14"/>
        </filter>
        <radialGradient id="${id}-pink" cx="50%" cy="85%" r="85%"><stop stop-color="#d66a91" stop-opacity=".85"/><stop offset=".48" stop-color="#eda0bd" stop-opacity=".72"/><stop offset="1" stop-color="#f9d6e3" stop-opacity=".85"/></radialGradient>
        <g id="${id}-petal"><path d="M0 2C-3-1-10-5-9-10-9-15-5-18-1-15L1-13 4-16C9-18 12-12 9-7 7-2 3 0 0 2Z" fill="url(#${id}-pink)"/><path d="M0 0Q-1-7-4-11M0 0Q3-5 5-10" fill="none" stroke="#cf7197" stroke-opacity=".32" stroke-width=".45"/></g>
        <g id="${id}-flower">${[0,73,146,218,289].map((a,i)=>`<use href="#${id}-petal" transform="rotate(${a}) scale(${[1,.88,.97,.9,1.04][i]})"/>`).join('')}<g fill="none" stroke="#af4c74" stroke-width=".55"><path d="M0 0L-4-5M0 0L3-5M0 0L5 1M0 0L1 5M0 0L-4 3"/></g><g fill="#ad4b70"><circle r="1.8"/><circle cx="-4" cy="-5" r=".7"/><circle cx="3" cy="-5" r=".65"/><circle cx="5" cy="1" r=".7"/></g></g>
        ${branches.map(([delay,line],i)=>`<mask id="${id}-grow-${i}" maskUnits="userSpaceOnUse" x="-85" y="-24" width="440" height="418"><path class="ink-branch" data-grow="${delay}" d="${line}" fill="none" stroke="white" stroke-width="${i===0?58:38}" stroke-linecap="butt" stroke-linejoin="round"/></mask>`).join('')}
      </defs>
      <g fill="none" stroke="#55434d" stroke-linecap="round" stroke-linejoin="round" opacity=".92" filter="url(#${id}-ink)">${branches.map(([,line],i)=>`<path class="branch-body" d="${line}" stroke-width="${i===0?18:i<4?10:5.6}" mask="url(#${id}-grow-${i})"/>`).join('')}</g>
      <g fill="none" stroke="#ffffff" stroke-linecap="round" opacity=".14">${branches.map(([,line],i)=>`<path d="${line}" stroke-width="${i===0?2.2:1}" stroke-dasharray="${i===0?'20 10 4 13':'9 8'}" mask="url(#${id}-grow-${i})"/>`).join('')}</g>
      ${flowers.map(([x,y,s,r,t],i)=>`<g transform="translate(${x+(index&&i%3===0?3:0)} ${y}) rotate(${r+index*19}) scale(${s*.76})"><g class="blossom-bloom" data-bloom="${t+index*.04}"><use href="#${id}-flower"/></g></g>`).join('')}
      ${[[103,116,1],[201,70,1.15],[263,87,.8],[270,211,1],[153,349,.85]].map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s*.84})"><g class="blossom-bloom" data-bloom="${1.1+i*.07}"><path d="M0 3Q-7-3-3-8Q1-10 4-6Q7 0 0 3" fill="#db8eaa"/><path d="M0 4L-2 0 2 1" fill="#60414d"/></g></g>`).join('')}
    </svg>`;
  }).join('');
}
