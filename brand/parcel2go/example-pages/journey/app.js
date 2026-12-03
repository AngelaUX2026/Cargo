/* Shared UI helpers for the Parcel2Go journey refresh prototype. */
const LOGO_LIGHT = "https://images.ctfassets.net/v78wipeni189/64BxmUxJcLidWVmwjDUHIy/317693d8ff6173f69ae4187fec43a0f3/P2G.svg";
const LOGO_DARK  = "https://images.ctfassets.net/v78wipeni189/4mK3DovUUsWWaTXCTXD9Ka/6120f72438eacf2c52e18b0f6a5d8993/P2G.svg";

const ICON = {
  star:(c='var(--gold)',s=14)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}"><polygon points="12 2 15 9 22 9.3 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9.3 9 9"/></svg>`,
  check:(c='var(--secondary)',s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  info:(s=15)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12" y2="8"/></svg>`,
  warn:(s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12" y2="17"/></svg>`,
  printer:(s=14)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  track:(s=13)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  pen:(s=13)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>`,
  chevron:(s=16)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  pin:(s=15)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  home:(s=15)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 3l9 7"/><path d="M5 9v11h14V9"/></svg>`,
  users:(s=15)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`
};
function stars(n,size=13){let h='';for(let i=1;i<=5;i++){h+=ICON.star(i<=Math.round(n)?'var(--gold)':'#d9dee4',size);}return `<span class="row" style="gap:1px">${h}</span>`;}

const STEPS=['Address details','Parcel details','Order summary','Payment options'];

function renderHeader(){return `<header class="site"><div class="container">
  <div class="row" style="gap:30px">
    <img src="${LOGO_LIGHT}" alt="Parcel2Go" style="height:30px" />
    <nav class="main"><a>Smart Send</a><a href="quote-results.html">Get a quote</a><a>Services</a><a>Track a parcel</a><a>Seller hub</a><a>Help</a></nav>
  </div>
  <div class="row hdr-right" style="gap:14px">
    <a aria-label="Basket" class="row" style="color:var(--heading)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 3-1.4 8.2a1.5 1.5 0 0 1-1.5 1.3H6.9a1.5 1.5 0 0 1-1.5-1.3L4 11z"/><path d="M9 8 12 3l3 5"/><line x1="9.5" y1="13" x2="9.5" y2="18"/><line x1="14.5" y1="13" x2="14.5" y2="18"/></svg></a>
    <a class="btn row" style="background:#eef1f4;border-color:#dfe4ea;color:var(--heading);padding:8px 16px;gap:8px">Sign in <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 19a6 6 0 0 1 11 0"/></svg></a>
    <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" onclick="var o=this.getAttribute('aria-expanded')==='true';this.setAttribute('aria-expanded',!o);document.getElementById('mnav').hidden=o"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg></button>
  </div></div>
  <nav class="mnav" id="mnav" hidden><a>Smart Send</a><a href="quote-results.html">Get a quote</a><a>Services</a><a>Track a parcel</a><a>Seller hub</a><a>Help</a></nav></header>`;}

function renderFooter(){const cols=[['Parcel2Go',['About us','Careers','Reviews','Blog']],['Services',['Send a parcel','International','Drop off','Business']],['Support',['Help centre','Track a parcel','Claims','Contact us']],['Legal',['Terms & Conditions','Privacy policy','Cookie Policy','Site Map']]];
  return `<footer class="site"><div class="container" style="padding:32px 24px">
   <div class="cols"><div><img src="${LOGO_DARK}" alt="Parcel2Go" style="height:28px" /><p class="small" style="max-width:230px;margin-top:12px">Compare and book parcel delivery with the UK's most trusted couriers.</p></div>
   ${cols.map(([h,items])=>`<div><div style="color:#fff;font-weight:700;margin-bottom:10px;font-size:14px">${h}</div><ul>${items.map(i=>`<li><a>${i}</a></li>`).join('')}</ul></div>`).join('')}</div>
   <div class="hr" style="background:#48535e;margin:22px 0 12px"></div>
   <div class="tiny">© Parcel2Go.com Ltd 1995–2026. &nbsp;|&nbsp; Company Number: 02591405 &nbsp;|&nbsp; VAT Number: 597 8491 61</div>
  </div></footer>`;}

function renderStepper(active){return `<div class="card" style="padding:16px 22px;margin-bottom:18px">
  <div class="stepper" style="grid-template-columns:repeat(${STEPS.length},1fr)">
    ${STEPS.map((label,i)=>{const done=i<active,cur=i===active;const color=done?'var(--heading)':cur?'var(--secondary)':'#9aa8b6';
      return `<div class="step"><div class="row" style="gap:9px">
        <span style="width:24px;height:24px;border-radius:50%;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;background:${done?'var(--heading)':cur?'var(--secondary)':'var(--mid)'};color:${done||cur?'#fff':'#7c8b99'}">${done?ICON.check('#fff',14):i+1}</span>
        <span class="lbl" style="color:${color};font-weight:${cur?700:600}">${label}</span></div>
        <div class="bar" style="background:${done||cur?color:'var(--mid)'}"></div></div>`;}).join('')}
  </div>
  <div class="infonote" style="margin-top:12px">${ICON.info(14)}<span>Fields marked with * are required</span></div>
</div>`;}

/* Selected-service order rail (matches the Figma FedEx International Economy frame) */
const RAIL={courier:'FedEx',bar:'#4d148c',service:'FedEx International Economy® DropOff',
  reasons:['Delivery within 3 working days','£20.00 inclusive Parcel Protection','Free parcel tracking','Printer required','Over 8,000 drop off points across the UK'],
  breakdown:[['Base Price','£19.29'],['Full Parcel Protection','£3.99'],['Delivery Guarantee','£1.53'],['SMS','£0.50'],['VAT','£6.10']],
  total:'£31.41'};
function renderRail(extra=''){return `<aside class="rail">
  <div class="card">
    <img src="../../courier-logos/fedex.webp" alt="${RAIL.courier}" style="height:44px;width:auto;border-radius:6px;margin-bottom:12px" />
    <div class="strong" style="color:var(--heading);margin-bottom:14px">${RAIL.service}</div>
    <div class="strong small" style="color:var(--heading);margin-bottom:9px">Why you chose this service</div>
    <div class="stack" style="gap:7px;margin-bottom:16px">
      ${RAIL.reasons.map(r=>`<div class="row small" style="gap:8px;align-items:flex-start">${ICON.check('var(--secondary)',15)}<span>${r}</span></div>`).join('')}
    </div>
    <div class="strong small" style="color:var(--heading);margin-bottom:9px">Order Breakdown</div>
    <div class="breakdown">${RAIL.breakdown.map(([k,v])=>`<div><span class="muted">${k}</span><span>${v}</span></div>`).join('')}</div>
    <div class="hr"></div>
    <div class="spread"><span class="strong" style="color:var(--heading)">Total:</span><span class="strong" style="color:var(--heading);font-size:20px">${RAIL.total}</span></div>
    ${extra}
  </div>
</aside>`;}

function mountChrome(active){
  const h=document.getElementById('header'); if(h) h.outerHTML=renderHeader();
  const f=document.getElementById('footer'); if(f) f.outerHTML=renderFooter();
  const s=document.getElementById('stepper'); if(s && active!==undefined) s.outerHTML=`<div>${renderStepper(active)}</div>`;
}
function nextStep(msg){ if(msg){window.location.href=msg;} }
