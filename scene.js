// Original landscape. The same house changes light with the selected shift.
function landscape(late) {
  let seed=41
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function fir(x,y,h,color) {
    let edge=[]
    for(let i=1;i<=9;i++){
      const b=i/10,w=(.025+b*.16)*(.82+rand()*.28)
      edge.push([w*.52,b-.13],[w,b],[w*.58,b-.025])
    }
    const points=edge.concat(edge.slice().reverse().map(([a,b])=>[-a,b])).map(([a,b])=>(a*h).toFixed(1)+','+(b*h).toFixed(1))
    return `<g transform="translate(${x} ${y-h})" fill="${color}"><rect x="-1" y="${h*.72}" width="2" height="${h*.3}"/><polygon points="0,0 ${points.join(' ')}"/></g>`
  }
  function forest(x,y,n,h,c,step=12){
    return Array.from({length:n},(_,i)=>fir(x+i*step,y+rand()*12,h*(.42+.7*rand()),c)).join('')
  }
  function shrubs(x,y,n,c,r=14){
    return Array.from({length:n},(_,i)=>`<circle cx="${x+i*r*.84}" cy="${y-rand()*r*.48}" r="${r*(.5+rand()*.7)}" fill="${c}"/>`).join('')
  }
  const lines=Array.from({length:42},(_,i)=>`<path d="M${441+i*4} 100v158"/>`).join('')
  return `<svg class="scene" viewBox="0 0 820 300" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ffbb86"/><stop offset=".69" stop-color="#ffdda4"/><stop offset="1" stop-color="#fff5c3"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#fff9bd"/><stop offset="1" stop-color="#ffec9e" stop-opacity="0"/></radialGradient>
    <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#ed9253"/><stop offset=".6" stop-color="#ffce76"/><stop offset="1" stop-color="#fff1a8"/></linearGradient>
    <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#884736"/><stop offset="1" stop-color="#d37545"/></linearGradient>
    <linearGradient id="roof" x2="0" y2="1"><stop stop-color="#543733"/><stop offset="1" stop-color="#332c30"/></linearGradient>
    <clipPath id="gable"><path d="M438 170L516 105 599 173V261H438Z"/></clipPath>
  </defs>
  <rect width="820" height="300" fill="url(#sky)"/>
  <circle cx="308" cy="127" r="151" fill="url(#halo)"/>
  <circle cx="308" cy="127" r="52" fill="#fff9d6"/>
  <g fill="#fff6d5" opacity=".55"><path d="M56 96Q130 91 142 90Q171 82 195 90L268 96Z M530 60L615 55Q641 45 665 53Q678 50 698 55L758 60Z M167 118L234 114L302 118Z M395 85L430 81L498 85Z"/></g>
  <g stroke="#915041" stroke-width="2.1" stroke-linecap="round" fill="none"><path d="M354 61q8 0 11 6q3-8 12-10M391 46q5 0 8 4q2-6 8-7M403 75q5-1 8 3q2-5 8-7"/></g>
  <path fill="#f7ad72" d="M0 148L95 122 163 151 217 127 262 149 315 171 375 149 422 124 443 127 497 100 627 162 737 106 820 132V300H0Z"/>
  <path fill="#ec9060" d="M0 151L53 125 142 156 168 151 252 185 338 197 436 155 598 137 675 161 793 111 820 119V300H0Z"/>
  <path fill="#d87955" d="M0 176Q65 158 145 185T278 205Q348 187 376 186L478 161 650 182 820 148V300H0Z"/>
  ${forest(108,210,29,30,'#d87955')}
  <path fill="#bc6047" d="M0 197L110 187Q166 192 245 223L404 199 820 178V300H0Z"/>
  ${forest(89,227,29,47,'#bc6047')}${forest(680,201,15,85,'#ae5843')}
  <path fill="#94483c" d="M0 238Q132 206 223 239Q279 248 414 211L820 209V300H0Z"/>
  ${forest(283,243,14,75,'#97493e')}${forest(703,223,13,104,'#834338')}
  ${fir(391,245,133,'#703b35')}${fir(739,219,122,'#633432')}${fir(775,245,184,'#4b3031')}${fir(812,241,207,'#392b2f')}
  <path fill="#6a3730" d="M0 265L242 258 435 236 820 228V300H0Z"/>
  <g>
  <path fill="#412e2e" d="M566 173H710V263H567Z"/>
  <path fill="#493232" d="M627 131V83H653V141Z"/><path fill="#a45b40" d="M627 84H635V132H627Z"/><path fill="#35292c" d="M623 79H657V86H623Z"/>
  <path d="M515 95H650L732 172H590Z" fill="url(#roof)"/>
  <path d="M528 103H657M541 115H669M553 127H681M565 139H693M577 151H705" fill="none" stroke="#67413a" stroke-width="1"/>
  <g clip-path="url(#gable)"><rect x="436" y="106" width="166" height="155" fill="url(#wall)"/><g stroke="#7d402f" stroke-width="1" opacity=".68">${lines}</g></g>
  <path d="M411 177L515 88 616 177H600L515 106 430 177Z" fill="#352a2b"/>
  <path d="M409 175L515 86H651L654 90H516L412 180Z" fill="#a24e35"/>
  <path fill="#ffb356" d="M435 175L516 107 592 172 516 110Z"/>
  <path fill="url(#glass)" stroke="#4e3029" stroke-width="5" d="M465 171L515 127 567 171V185H465Z"/>
  <path d="M515 128V186M488 151V186M542 151V186" fill="none" stroke="#58332a" stroke-width="4"/>
  <path d="M420 185H724L749 203H395Z" fill="#392c2b"/>
  <path fill="#ed9047" d="M407 203H595V206H407Z"/>
  <path fill="#422e2c" d="M411 206H594V263H411Z"/>
  <path fill="url(#glass)" d="M423 211H530V258H423Z M548 211H580V258H548Z M620 210H696V255H620Z"/>
  <path fill="#824433" d="M600 206H610V259H600Z M706 206H715V259H706Z"/>
  <path fill="#704333" d="M424 247h14v-7q0-5 6-5h32q7 0 7 6v6h6v12h-65Z M503 259v-26h-10l5-12h13l5 12h-10v26Z M646 256v-15h-16v-4h52v4h-31v15Z"/>
  <path d="M448 210v49M475 210v49M502 210v49M644 209v48M670 209v48M564 209v48" stroke="#402c2c" stroke-width="4"/>
  <path fill="#32272a" d="M395 257H728V265H395Z"/>
  <path fill="#bc6740" d="M387 264H735V267H387Z"/>
  </g>
  ${shrubs(320,262,12,'#8a4231')}${shrubs(691,252,11,'#623332',17)}
  ${fir(348,282,123,'#532f2d')}${fir(313,288,100,'#683633')}${fir(370,286,90,'#3f2a2a')}
  <path d="M0 267Q118 281 203 261Q242 252 370 268L634 267 820 243V300H0Z" fill="#4a2d2b"/>
  <path fill="#ce7850" d="M522 267H592Q535 277 579 283Q617 288 627 300H525Q544 294 518 286Q460 275 522 267Z"/>
  ${shrubs(208,286,16,'#71392e',17)}${shrubs(315,299,11,'#36282a',19)}${shrubs(688,279,12,'#38272a',23)}${shrubs(654,300,12,'#2c2527',23)}
  </svg>`
}
