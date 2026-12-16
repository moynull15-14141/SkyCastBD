const CITIES=[
{name:'ঢাকা',en:'Dhaka',lat:23.8103,lon:90.4125},{name:'চট্টগ্রাম',en:'Chattogram',lat:22.3569,lon:91.7832},
{name:'খুলনা',en:'Khulna',lat:22.8456,lon:89.5403},{name:'রাজশাহী',en:'Rajshahi',lat:24.3745,lon:88.6042},
{name:'সিলেট',en:'Sylhet',lat:24.9045,lon:91.8611},{name:'বরিশাল',en:'Barishal',lat:22.7010,lon:90.3535},
{name:'রংপুর',en:'Rangpur',lat:25.7439,lon:89.2752},{name:'ময়মনসিংহ',en:'Mymensingh',lat:24.7471,lon:90.4203},
{name:'কক্সবাজার',en:"Cox's Bazar",lat:21.9162,lon:92.1018},{name:'কুমিল্লা',en:'Cumilla',lat:23.4607,lon:91.1809}
];
const $=s=>document.querySelector(s);const fmt=(n,d=0)=>Number.isFinite(n)?n.toFixed(d):'—';
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function bnDateTime(){const d=new Date();if(document.documentElement.lang==='en')return d.toLocaleString('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});const H=d.getHours();const period=H<5?'রাত':H<12?'সকাল':H<16?'দুপুর':H<19?'বিকেল':'রাত';const h12=H%12||12;return `${bn(d.getDate())}/${bn(d.getMonth()+1)}/${bn(d.getFullYear())}, ${bn(h12)}:${bn(String(d.getMinutes()).padStart(2,'0'))} ${period}`}
function condition(code){if(code===0)return'পরিষ্কার আকাশ';if([1,2].includes(code))return'আংশিক মেঘলা';if(code===3)return'মেঘলা';if([45,48].includes(code))return'কুয়াশা';if(code>=51&&code<=67)return'বৃষ্টি';if(code>=80&&code<=82)return'বৃষ্টির ঝাপটা';if(code>=95)return'বজ্রসহ বৃষ্টি';return'পরিবর্তনশীল আবহাওয়া'}
function aqiLabel(a){if(a<=50)return['ভালো',''];if(a<=100)return['মাঝারি',''];if(a<=150)return['সংবেদনশীলদের জন্য অস্বাস্থ্যকর','warn'];if(a<=200)return['অস্বাস্থ্যকর','bad'];return['খুব অস্বাস্থ্যকর','bad']}
async function weather(lat,lon){const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;const r=await fetch(u);if(!r.ok)throw new Error('weather');return r.json()}
async function aqi(lat,lon){const u=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5&hourly=us_aqi&timezone=auto&forecast_days=2`;const r=await fetch(u);if(!r.ok)throw new Error('aqi');return r.json()}
function cityUrl(c){return `/city.html?name=${encodeURIComponent(c.name)}&en=${encodeURIComponent(c.en)}&lat=${c.lat}&lon=${c.lon}`}
async function loadDecision(lat=23.8103,lon=90.4125,placeName){const el=$('#decision');if(!el)return;const place=placeName||(document.documentElement.lang==='en'?'Dhaka':'ঢাকা');try{const [w,a]=await Promise.all([weather(lat,lon),aqi(lat,lon)]);const rain=w.daily.precipitation_probability_max[0];const max=w.daily.temperature_2m_max[0],min=w.daily.temperature_2m_min[0];const aq=a.current.us_aqi;const [label]=aqiLabel(aq);const isEn=document.documentElement.lang==='en';
const umbrella=isEn?(rain>=50?'Take an umbrella':rain>=20?'Carry a small umbrella':'An umbrella is unlikely to be needed for rain'):(rain>=50?'ছাতা সঙ্গে নিন':rain>=20?'ছোট ছাতা সঙ্গে রাখুন':'বৃষ্টির জন্য ছাতা দরকার হওয়ার সম্ভাবনা কম');
const verdict=isEn?(rain>=50?'Take an umbrella with you today.':aq>150?'Pay more attention to air quality than rain today.':min<=16?'Light warm clothing will be comfortable this morning.':'Check temperature and air conditions before going out today.'):(rain>=50?'আজ ছাতা সঙ্গে নিয়ে বের হোন।':aq>150?'আজ বৃষ্টির চেয়ে বাতাসের মানের দিকে বেশি নজর দিন।':min<=16?'আজ সকালে হালকা গরম পোশাক সুবিধাজনক হবে।':'আজ বের হওয়ার আগে তাপমাত্রা ও বাতাসের অবস্থা দেখে নিন।');el.innerHTML=`<div class="decision-place">📍 ${place}</div><div class="verdict">${verdict}</div><div class="grid"><div class="mini"><b>${isEn?'Umbrella':'ছাতা'}</b><span>${umbrella} (${isEn?rain:bn(rain)}%)</span></div><div class="mini"><b>${isEn?'Temperature':'তাপমাত্রা'}</b><span>${isEn?fmt(min):bn(fmt(min))}–${isEn?fmt(max):bn(fmt(max))}°C</span></div><div class="mini"><b>${isEn?'Air Quality':'বাতাস'}</b><span>AQI ${isEn?fmt(aq):bn(fmt(aq))} · ${isEn?({ভালো:'Good',মাঝারি:'Moderate','সংবেদনশীলদের জন্য অস্বাস্থ্যকর':'Unhealthy for sensitive groups',অস্বাস্থ্যকর:'Unhealthy','খুব অস্বাস্থ্যকর':'Very unhealthy'}[label]||label):label}</span></div><div class="mini"><b>${isEn?'Now':'এখন'}</b><span>${isEn?fmt(w.current.temperature_2m):bn(fmt(w.current.temperature_2m))}°C · ${isEn?({0:'Clear sky',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy'}[w.current.weather_code]||'Changeable weather'):condition(w.current.weather_code)}</span></div></div><p class="source">${isEn?'Data: Open-Meteo forecast and modelled air-quality data':'তথ্য: Open-Meteo forecast ও modelled air-quality data'} · ${place} · ${isEn?'Checked':'যাচাই'}: ${bnDateTime()}${isEn?'. Forecasts can change.':'। Forecast পরিবর্তন হতে পারে।'}</p>`}catch(e){el.innerHTML='<div class="verdict">এই মুহূর্তে যাচাই করা তথ্য পাওয়া যাচ্ছে না।</div><p class="source">পুরোনো বা অনুমানভিত্তিক মান দেখানো হচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>'}}
async function loadCities(){const el=$('#cities');if(!el)return;el.innerHTML=CITIES.slice(0,8).map(c=>`<article class="card"><h3>${c.name}</h3><p class="muted">তথ্য লোড হচ্ছে…</p></article>`).join('');const rows=await Promise.all(CITIES.slice(0,8).map(async c=>{try{const [w,a]=await Promise.all([weather(c.lat,c.lon),aqi(c.lat,c.lon)]);const [label,cls]=aqiLabel(a.current.us_aqi);return `<article class="card"><h3><a href="${cityUrl(c)}">${c.name}</a></h3><div class="temp">${bn(fmt(w.current.temperature_2m))}°C</div><p>${condition(w.current.weather_code)}<br>বৃষ্টির সম্ভাবনা ${bn(w.daily.precipitation_probability_max[0])}%</p><span class="badge ${cls}">AQI ${bn(fmt(a.current.us_aqi))} · ${label}</span></article>`}catch(e){return `<article class="card"><h3>${c.name}</h3><p>তথ্য এখন পাওয়া যাচ্ছে না।</p></article>`}}));el.innerHTML=rows.join('')}
async function loadTable(){const el=$('#dataTable');if(!el)return;const mode=el.dataset.mode;const rows=await Promise.all(CITIES.map(async c=>{try{if(mode==='aqi'){const a=await aqi(c.lat,c.lon);const [label,cls]=aqiLabel(a.current.us_aqi);return `<tr><td><a href="${cityUrl(c)}">${c.name}</a></td><td>${bn(fmt(a.current.us_aqi))}</td><td><span class="badge ${cls}">${label}</span></td><td>${bn(fmt(a.current.pm2_5))} µg/m³</td></tr>`}const w=await weather(c.lat,c.lon);return `<tr><td><a href="${cityUrl(c)}">${c.name}</a></td><td>${bn(w.daily.precipitation_probability_max[0])}%</td><td>${bn(w.daily.precipitation_probability_max[1])}%</td><td>${bn(fmt(w.daily.temperature_2m_min[0]))}–${bn(fmt(w.daily.temperature_2m_max[0]))}°C</td></tr>`}catch(e){return `<tr><td>${c.name}</td><td colspan="3">তথ্য পাওয়া যাচ্ছে না</td></tr>`}}));el.innerHTML=rows.join('')}
async function loadCity(){const el=$('#cityDetail');if(!el)return;const q=new URLSearchParams(location.search);const name=q.get('name')||'ঢাকা',lat=parseFloat(q.get('lat')||'23.8103'),lon=parseFloat(q.get('lon')||'90.4125');const isEn=document.documentElement.lang==='en';document.title=isEn?`${name} Weather | SkyCastBD`:`${name} আবহাওয়া | SkyCastBD`;$('#cityName').textContent=isEn?`${name}: Weather today`:`${name}: আজকের আবহাওয়া`;try{const [w,a]=await Promise.all([weather(lat,lon),aqi(lat,lon)]);const [label,cls]=aqiLabel(a.current.us_aqi);const hours=w.hourly.time.slice(0,24).map((t,i)=>({t,temp:w.hourly.temperature_2m[i],rain:w.hourly.precipitation_probability[i]})).filter((_,i)=>i%3===0);el.innerHTML=`<div class="cards"><article class="card"><h3>এখন</h3><div class="temp">${bn(fmt(w.current.temperature_2m))}°C</div><p>${condition(w.current.weather_code)}<br>অনুভূত ${bn(fmt(w.current.apparent_temperature))}°C</p></article><article class="card"><h3>আজ</h3><div class="temp">${bn(fmt(w.daily.temperature_2m_min[0]))}–${bn(fmt(w.daily.temperature_2m_max[0]))}°C</div><p>বৃষ্টির সম্ভাবনা ${bn(w.daily.precipitation_probability_max[0])}%</p></article><article class="card"><h3>বাতাস</h3><div class="temp">${bn(fmt(a.current.us_aqi))}</div><span class="badge ${cls}">AQI · ${label}</span><p>PM2.5 ${bn(fmt(a.current.pm2_5))} µg/m³</p></article><article class="card"><h3>বাতাসের গতি</h3><div class="temp">${bn(fmt(w.current.wind_speed_10m))}</div><p>কিমি/ঘণ্টা</p></article></div><h2 style="margin:34px 0 16px">আজকের সময়ভিত্তিক পূর্বাভাস</h2><div class="hourly">${hours.map(h=>`<div class="hour"><b>${bn(h.t.slice(11,16))}</b><div class="temp" style="font-size:28px">${bn(fmt(h.temp))}°C</div><span>বৃষ্টি ${bn(h.rain)}%</span></div>`).join('')}</div><h2 style="margin:34px 0 16px">৭ দিনের পূর্বাভাস</h2><table class="table"><thead><tr><th>তারিখ</th><th>অবস্থা</th><th>তাপমাত্রা</th><th>বৃষ্টি</th></tr></thead><tbody>${w.daily.time.map((d,i)=>`<tr><td>${bn(d)}</td><td>${condition(w.daily.weather_code[i])}</td><td>${bn(fmt(w.daily.temperature_2m_min[i]))}–${bn(fmt(w.daily.temperature_2m_max[i]))}°C</td><td>${bn(w.daily.precipitation_probability_max[i])}%</td></tr>`).join('')}</tbody></table><p class="source">তথ্য: Open-Meteo forecast ও modelled air-quality data · Asia/Dhaka · যাচাই: ${bnDateTime()}। Forecast পরিবর্তন হতে পারে। জরুরি আবহাওয়ায় সরকারি সতর্কতা অনুসরণ করুন।</p>`}catch(e){el.innerHTML='<div class="callout">এই মুহূর্তে যাচাই করা তথ্য পাওয়া যাচ্ছে না। পুরোনো মান দেখানো হচ্ছে না।</div>'}}
function setupSearch(){const input=$('#citySearch'),btn=$('#searchBtn'),out=$('#searchResults');if(!input)return;async function run(){const q=input.value.trim();if(!q)return;out.innerHTML='<p class="muted">খোঁজা হচ্ছে…</p>';try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=bn&format=json`);const j=await r.json();const items=(j.results||[]).filter(x=>x.country_code==='BD');out.innerHTML=items.length?items.map(x=>`<button class="result" data-name="${x.name}" data-lat="${x.latitude}" data-lon="${x.longitude}"><b>${x.name}</b> · ${x.admin1||'বাংলাদেশ'}</button>`).join(''):'<p>বাংলাদেশের এই শহরটি পাওয়া যায়নি। ইংরেজি নাম দিয়েও চেষ্টা করুন।</p>';out.querySelectorAll('.result').forEach(b=>b.onclick=()=>location.href=`/city.html?name=${encodeURIComponent(b.dataset.name)}&lat=${b.dataset.lat}&lon=${b.dataset.lon}`)}catch(e){out.innerHTML='<p>Search এখন কাজ করছে না।</p>'}}btn.onclick=run;input.addEventListener('keydown',e=>{if(e.key==='Enter')run()})}
window.__skycastDecision=loadDecision;loadDecision();loadCities();loadTable();loadCity();setupSearch();

// Day/night theme
(function(){const saved=localStorage.getItem('skycast-theme');const preferred=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=saved||preferred;const nav=document.querySelector('.nav');if(nav&&!document.querySelector('.theme-toggle')){const b=document.createElement('button');b.className='theme-toggle';b.type='button';const label=()=>b.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';label();b.setAttribute('aria-label','দিন ও রাতের মোড বদলান');b.onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('skycast-theme',document.documentElement.dataset.theme);label()};nav.appendChild(b)}})();

// Bangla / English language toggle
(function(){
 const dict={'হোম':'Home','ফোরকাস্ট':'Forecast','বৃষ্টি':'Rain','বাতাস':'Air Quality','ভ্রমণ':'Travel','ব্লগ':'Blog','স্টোর':'Store','ফেসবুক':'Facebook','ঘুরে দেখুন':'Explore','প্রতিষ্ঠান':'Company','আস্থা ও তথ্য':'Trust','আজকের ঢাকা':'Dhaka Today','বাতাসের মান':'Air Quality','আমাদের সম্পর্কে':'About','যোগাযোগ':'Contact','গোপনীয়তা':'Privacy','শর্তাবলি':'Terms','তথ্যের উৎস':'Data Sources','বের হওয়ার আগে আজকের আবহাওয়া সিদ্ধান্ত':'Today’s weather decision before you go out','আপনার শহর খুঁজুন':'Find your city','আজ বের হওয়ার আগে যা যা দেখবেন':'What to check before going out today','কেন SkyCastBD?':'Why SkyCastBD?','সাধারণ প্রশ্ন':'Frequently asked questions','আবহাওয়া বোঝার সহজ গাইড':'Simple weather guides','আরও দেখুন':'Explore more','সংবাদ':'News'};
 const rev=Object.fromEntries(Object.entries(dict).map(([k,v])=>[v,k]));
 let lang=localStorage.getItem('skycast-lang')||'bn';
 function apply(){
   document.documentElement.lang=lang==='en'?'en':'bn';
   const map=lang==='en'?dict:rev;
   document.querySelectorAll('a,b,h1,h2,h3,button').forEach(el=>{
     if(el.children.length===0){const s=el.textContent.trim();if(map[s])el.textContent=map[s];}
   });
   const b=document.querySelector('.lang-toggle');if(b)b.textContent=lang==='en'?'বাংলা':'EN';
 }
 const nav=document.querySelector('.nav');
 if(nav&&!document.querySelector('.lang-toggle')){
   const b=document.createElement('button');b.className='lang-toggle';b.type='button';b.setAttribute('aria-label','Language / ভাষা');
   b.onclick=()=>{lang=lang==='en'?'bn':'en';localStorage.setItem('skycast-lang',lang);location.reload();};
   nav.appendChild(b);
 }
 apply();
})();

// Scroll reveal animation
(function(){const els=document.querySelectorAll('section .card,section .trust,section .callout,section .prose,section .table');els.forEach(e=>e.classList.add('reveal'));if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}}),{threshold:.12});els.forEach(e=>io.observe(e))}else els.forEach(e=>e.classList.add('visible'))})();
// Full-site English translation for common content
(function(){
 const extra={
 'বাংলাদেশের প্রতিদিনের সিদ্ধান্তের জন্য সহজ বাংলায় আবহাওয়া ও বাতাসের তথ্য।':'Simple weather and air information for everyday decisions in Bangladesh.',
 'তথ্য: Open-Meteo forecast ও modelled air-quality data।':'Data: Open-Meteo forecast and modelled air-quality data.',
 'Forecast পরিবর্তন হতে পারে। জরুরি আবহাওয়ায় সরকারি সতর্কতা অনুসরণ করুন।':'Forecasts can change. Follow official warnings during severe weather.',
 'আজকের ঢাকা':'Dhaka Today','ভ্রমণের আবহাওয়া':'Travel Weather','বাতাসের মান':'Air Quality',
 'Commuter, student ও job holderদের জন্য প্রতিদিনের সিদ্ধান্ত।':'Daily decisions for commuters, students and job holders.',
 'আজকের সিদ্ধান্ত দেখুন →':'See today’s decision →','ভ্রমণ পরিকল্পনা →':'Plan your trip →','AQI দেখুন →':'See AQI →',
 'কক্সবাজার, সিলেটসহ ভ্রমণের আগে বৃষ্টি ও তাপমাত্রা যাচাই করুন।':'Check rain and temperature before travelling to Cox’s Bazar, Sylhet and beyond.',
 'AQI মানে কী, কখন mask ভাববেন, সহজ ভাষায় জানুন।':'Learn what AQI means and when to consider a mask, in simple language.',
 'তথ্য নিয়ে আমাদের নিয়ম':'Our data principles',
 'আমরা অপ্রমাণিত accuracy claim করি না। প্রতিটি forecast-এর উৎস ও যাচাইয়ের সময় দেখানো হয়। AQI modelled forecast data, সরাসরি sensor reading নয়। জরুরি আবহাওয়ায় সরকারি সতর্কতা অনুসরণ করুন।':'We do not make unproven accuracy claims. Every forecast shows its source and check time. AQI is modelled forecast data, not a direct sensor reading. Follow official warnings during severe weather.',
 'তথ্যের উৎস ও পদ্ধতি →':'Data sources and method →',
 'এক নজরে প্রতিদিনের গুরুত্বপূর্ণ সিদ্ধান্ত।':'Important daily decisions at a glance.',
 'ছাতা লাগবে কি?':'Do you need an umbrella?','কেমন পোশাক পরবেন?':'What should you wear?','মাস্ক দরকার কি?':'Do you need a mask?','যাত্রা নিরাপদ তো?':'Is your trip safe?',
 'বৃষ্টির সম্ভাবনা ও পরিমাণ দেখে সিদ্ধান্ত নিন।':'Decide using rain probability and expected rainfall.',
 'অনুভূত তাপমাত্রা দেখে হালকা বা আরামদায়ক পোশাক বেছে নিন।':'Choose light, comfortable clothing using the feels-like temperature.',
 'বাতাসের মান ও ধুলিকণার মাত্রা বুঝে বাইরে বের হোন।':'Understand air quality and particle levels before going out.',
 'গন্তব্যের বৃষ্টি, তাপমাত্রা ও বাতাস আগে যাচাই করুন।':'Check rain, temperature and air at your destination first.',
 'আমরা শুধু সংখ্যা দেখাই না—সংখ্যার মানে সহজ বাংলায় বুঝিয়ে দিই। প্রতিটি তথ্যের উৎস ও যাচাইয়ের সময় দেখানো হয়, আর অপ্রমাণিত নির্ভুলতার দাবি করা হয় না।':'We do not just show numbers — we explain what they mean in simple language. Every forecast shows its source and check time, with no unproven accuracy claims.',
 'সহজ বাংলা':'Simple language','সবার বোঝার মতো ভাষা':'Language everyone can understand','সিদ্ধান্তভিত্তিক':'Decision-based','ছাতা, পোশাক, মাস্ক ও ভ্রমণ':'Umbrella, clothing, mask and travel','স্বচ্ছ উৎস':'Transparent sources','তথ্য কোথা থেকে এসেছে জানুন':'Know where the data comes from','বাংলাদেশকেন্দ্রিক':'Bangladesh-focused','স্থানীয় মানুষের প্রয়োজন আগে':'Local needs first',
 'প্রতিদিনের সিদ্ধান্তে কাজে লাগবে এমন লেখা।':'Practical guides for everyday decisions.','সব লেখা দেখুন →':'See all articles →',
 'বৃষ্টির সম্ভাবনা মানে কী?':'What does rain probability mean?','বাতাসের মান খারাপ হলে কী করবেন?':'What to do when air quality is poor','ভ্রমণের আগে আবহাওয়া যাচাই':'Check weather before travelling','পড়ুন →':'Read →',
 'ঢাকার আজকের সিদ্ধান্ত, বৃষ্টির সম্ভাবনা, বাতাসের মান ও ভ্রমণের আবহাওয়া একসঙ্গে যাচাই করুন।':'Check Dhaka’s daily decision, rain probability, air quality and travel weather together.',
 'ঢাকার আজকের আবহাওয়া':'Dhaka weather today'
 };
 const rev=Object.fromEntries(Object.entries(extra).map(([k,v])=>[v,k]));
 function applyExtra(){
   const lang=document.documentElement.lang==='en'?'en':'bn';
   const map=lang==='en'?extra:rev;
   const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
   const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
   nodes.forEach(n=>{const s=n.textContent.trim();if(map[s])n.textContent=n.textContent.replace(s,map[s])});
 }
 document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(applyExtra,0)});
 applyExtra();
})();

// Translate dynamic weather content in English mode
(function(){
 const map={'ঢাকার সিদ্ধান্ত, বৃষ্টি ও বাতাসের মান এক পেজে প্রতিদিনের আপডেট আকারে দেখুন।':'See Dhaka’s decision, rain and air quality as a daily update on one page.','আজকের আপডেট পড়ুন':'Read today’s update','ঢাকার সিদ্ধান্ত দেখুন →':'See Dhaka’s decision →','আজকের আবহাওয়া সংবাদ':'Today’s weather news','আজকের আপডেট':'Today’s update','ঢাকার সিদ্ধান্ত':'Dhaka’s decision','আজকের':'Today’s','ঢাকার':'Dhaka’s','ঢাকা':'Dhaka','চট্টগ্রাম':'Chattogram','খুলনা':'Khulna','রাজশাহী':'Rajshahi','সিলেট':'Sylhet','বরিশাল':'Barishal','রংপুর':'Rangpur','ময়মনসিংহ':'Mymensingh','কক্সবাজার':'Cox’s Bazar','কুমিল্লা':'Cumilla','পরিষ্কার আকাশ':'Clear sky','আংশিক মেঘলা':'Partly cloudy','মেঘলা':'Cloudy','কুয়াশা':'Fog','বৃষ্টির ঝাপটা':'Rain showers','বজ্রসহ বৃষ্টি':'Thunderstorms','পরিবর্তনশীল আবহাওয়া':'Changeable weather','ভালো':'Good','মাঝারি':'Moderate','সংবেদনশীলদের জন্য অস্বাস্থ্যকর':'Unhealthy for sensitive groups','অস্বাস্থ্যকর':'Unhealthy','খুব অস্বাস্থ্যকর':'Very unhealthy','ছাতা সঙ্গে নিন':'Take an umbrella','ছোট ছাতা সঙ্গে রাখুন':'Carry a small umbrella','বৃষ্টির জন্য ছাতা দরকার হওয়ার সম্ভাবনা কম':'An umbrella is unlikely to be needed for rain','আজ ছাতা সঙ্গে নিয়ে বের হোন।':'Take an umbrella with you today.','আজ বৃষ্টির চেয়ে বাতাসের মানের দিকে বেশি নজর দিন।':'Pay more attention to air quality than rain today.','আজ সকালে হালকা গরম পোশাক সুবিধাজনক হবে।':'Light warm clothing will be comfortable this morning.','আজ বের হওয়ার আগে তাপমাত্রা ও বাতাসের অবস্থা দেখে নিন।':'Check temperature and air conditions before going out today.','ছাতা':'Umbrella','তাপমাত্রা':'Temperature','এখন':'Now','আজ':'Today','বাতাসের গতি':'Wind speed','তথ্য লোড হচ্ছে…':'Loading data…','তথ্য এখন পাওয়া যাচ্ছে না।':'Data is not available right now.','তথ্য পাওয়া যাচ্ছে না':'Data unavailable','খুঁজুন':'Search','বাংলা বা ইংরেজি নামে বাংলাদেশের শহর খুঁজুন।':'Search Bangladeshi cities by Bangla or English name.','বড় শহরগুলোর বর্তমান অবস্থা':'Current conditions in major cities','তথ্য কতটা নির্ভরযোগ্য?':'How reliable is the data?','জরুরি আবহাওয়ায় কী করব?':'What should I do in severe weather?','আমার শহর খুঁজে পাব কীভাবে?':'How do I find my city?','প্রতিদিন আপডেট পাব কীভাবে?':'How can I get daily updates?'};
 function tr(s){let out=s;Object.entries(map).sort((a,b)=>b[0].length-a[0].length).forEach(([k,v])=>{const esc=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');out=out.replace(new RegExp('(?<![\\u0980-\\u09FF])'+esc+'(?![\\u0980-\\u09FF])','g'),v)});out=out.replace(/বৃষ্টির সম্ভাবনা/g,'Rain probability').replace(/অনুভূত/g,'Feels like').replace(/কিমি\/ঘণ্টা/g,'km/h').replace(/তথ্য:/g,'Data:').replace(/যাচাই:/g,'Checked:').replace(/পরিবর্তন হতে পারে/g,'can change');return out}
 function apply(){if(document.documentElement.lang!=='en')return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{if(/[ঀ-৿]/.test(n.textContent))n.textContent=tr(n.textContent)});document.querySelectorAll('input[placeholder]').forEach(i=>i.placeholder='e.g. Dhaka, London, Dubai, Kathmandu')}
 document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,50)});
 new MutationObserver(()=>setTimeout(apply,30)).observe(document.body,{childList:true,subtree:true});
 apply();
})();

// Final English-mode completion
(function(){
 const map={'বাংলাদেশের প্রতিদিনের সিদ্ধান্তের জন্য':'For everyday decisions in Bangladesh','বের হওয়ার আগে':'Before you go out','আজকের আবহাওয়া সিদ্ধান্ত':'today’s weather decision','ছাতা লাগবে কি না, সকালে কেমন পোশাক সুবিধাজনক, গরম কেমন থাকবে আর বাতাসের মান কেমন—সব এক জায়গায়, সহজ বাংলায়।':'Umbrella, clothing, heat and air quality — everything in one place, in simple language.','ঢাকার আজকের তথ্য যাচাই করা হচ্ছে…':'Checking today’s Dhaka data…','বড় শহরগুলোর অবস্থা':'Conditions in major cities','তাপমাত্রা, বৃষ্টির সম্ভাবনা ও modelled AQI।':'Temperature, rain probability and modelled AQI.','বৃষ্টির outlook →':'Rain outlook →','বৃষ্টির তথ্য দেখুন →':'See rain information →','গরম':'Heat','ঢাকার সিদ্ধান্ত দেখুন →':'See Dhaka’s decision →','বাতাসের মান দেখুন →':'See air quality →','ভ্রমণের আবহাওয়া দেখুন →':'See travel weather →','৪০ শতাংশ সম্ভাবনা মানেই নিশ্চিত বৃষ্টি নয়—কীভাবে বুঝবেন জেনে নিন।':'A 40% probability does not mean certain rain — learn how to interpret it.','শিশু, বয়স্ক ও শ্বাসকষ্টে ভোগা মানুষের জন্য সতর্কতা।':'Guidance for children, older people and people with breathing difficulties.','কক্সবাজার, সিলেট, বান্দরবান বা অন্য গন্তব্যে যাওয়ার আগে যা দেখবেন।':'What to check before travelling to Cox’s Bazar, Sylhet, Bandarban or elsewhere.','তথ্য forecast মডেল থেকে আসে এবং সময়ের সঙ্গে বদলাতে পারে। আমরা উৎস ও যাচাইয়ের সময় দেখাই।':'Data comes from forecast models and can change over time. We show the source and check time.','ঘূর্ণিঝড়, বন্যা বা ভারী বৃষ্টির ক্ষেত্রে সরকারি সতর্কতা ও নির্দেশনা অনুসরণ করুন।':'Follow official warnings and guidance for cyclones, floods or heavy rain.','হোমপেজের অনুসন্ধান বাক্সে শহরের নাম লিখুন এবং সঠিক ফলাফলটি বেছে নিন।':'Type the city name in the homepage search box and choose the correct result.','আমাদের ফেসবুক পেজ অনুসরণ করুন; প্রতিদিনের সিদ্ধান্ত সেখানে প্রকাশের প্রস্তুতি চলছে।':'Follow our Facebook page; daily decisions are being prepared for publication there.','জরুরি আবহাওয়ায় সরকারি সতর্কতা অনুসরণ করুন।':'Follow official warnings during severe weather.','পরিবর্তন হতে পারে।':'can change.'};
 function apply(){if(document.documentElement.lang!=='en')return;document.title='SkyCastBD | Dhaka Weather Decision Today';const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{let s=n.textContent;Object.entries(map).forEach(([k,v])=>s=s.split(k).join(v));s=s.replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/ ও /g,' and ').replace(/।/g,'.');n.textContent=s})}
 document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,80)});
 new MutationObserver(()=>setTimeout(apply,40)).observe(document.body,{childList:true,subtree:true});apply();
})();

// Direct English text for key elements
(function(){function apply(){if(document.documentElement.lang!=='en')return;document.querySelectorAll('[data-en]').forEach(e=>e.textContent=e.dataset.en);document.querySelectorAll('.badge').forEach(e=>{const m={'বৃষ্টি':'Rain','বাতাস':'Air','ভ্রমণ':'Travel','গরম':'Heat'};if(m[e.textContent.trim()])e.textContent=m[e.textContent.trim()]});document.querySelectorAll('a').forEach(e=>{if(e.textContent.includes('সিদ্ধান্ত দেখুন'))e.textContent='See Dhaka’s decision →'});document.querySelectorAll('input[placeholder]').forEach(i=>{i.placeholder='e.g. Dhaka, London, Dubai, Kathmandu';i.setAttribute('aria-label','Search city')})}
document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,120)});new MutationObserver(()=>setTimeout(apply,60)).observe(document.body,{childList:true,subtree:true});apply()})();

// Complete static-page English dictionary
(function(){
 const map={
 'আবহাওয়া দেখুন →':'See weather →','শহর':'City','আগামীকাল':'Tomorrow','আবহাওয়া গাইড':'Weather guides','AQI মানে কী?':'What does AQI mean?','AQI সংখ্যা, PM2.5 ও mask নিয়ে সহজ ব্যাখ্যা।':'A simple explanation of AQI, PM2.5 and masks.','বৃষ্টির সম্ভাবনা বুঝুন':'Understand rain probability','৪০% সম্ভাবনা মানে কী, ছাতা নেবেন কি না।':'What a 40% chance means and whether to take an umbrella.','ভ্রমণে আবহাওয়া পরিকল্পনা':'Weather planning for travel','যাওয়ার আগে কোন তথ্যগুলো যাচাই করবেন।':'What to check before you go.','ব্যবহারের শর্ত':'Terms of Use',
 'ঢাকার আজকের আবহাওয়া সিদ্ধান্ত | SkyCastBD':'Dhaka Weather Decision Today | SkyCastBD','ঢাকা: বের হওয়ার আগে আজকের সিদ্ধান্ত':'Dhaka: today’s decision before going out','ছাতা, পোশাক, গরম, বাতাসের মান ও সন্ধ্যায় ফেরার আবহাওয়া।':'Umbrella, clothing, heat, air quality and evening return weather.','প্রতিদিন সকালে পেতে চান?':'Want it every morning?','SkyCastBD Facebook Page follow করে রাখুন। আমরা প্রতিদিনের সিদ্ধান্ত সহজ বাংলায় প্রকাশের প্রস্তুতি নিচ্ছি।':'Follow the SkyCastBD Facebook page. We are preparing daily decisions in simple language.','Facebook Page follow করুন':'Follow the Facebook page',
 'শহরের আবহাওয়া | SkyCastBD':'City Weather | SkyCastBD','শহরের আবহাওয়া':'City weather','বর্তমান অবস্থা, আজকের সিদ্ধান্ত, ৭ দিনের forecast ও বাতাসের মান।':'Current conditions, today’s decision, 7-day forecast and air quality.',
 'বাংলাদেশে আজ বৃষ্টির সম্ভাবনা | SkyCastBD':'Rain Probability in Bangladesh Today | SkyCastBD','বাংলাদেশে বৃষ্টির outlook':'Rain outlook in Bangladesh','আজ ও আগামীকাল বড় শহরগুলোতে বৃষ্টির সম্ভাবনা।':'Rain probability in major cities today and tomorrow.','আজকের তাপমাত্রা':'Temperature today','তথ্য: Open-Meteo forecast · Asia/Dhaka। সম্ভাবনা মানে নিশ্চিত বৃষ্টি নয়; forecast পরিবর্তন হতে পারে।':'Data: Open-Meteo forecast · Asia/Dhaka. Probability does not mean certain rain; forecasts can change.',
 'বাংলাদেশের AQI আজ | SkyCastBD':'Bangladesh AQI Today | SkyCastBD','বাংলাদেশের বাতাসের মান (AQI)':'Air quality in Bangladesh (AQI)','Modelled AQI forecast ও সহজ ভাষায় এর মানে।':'Modelled AQI forecast and what it means in simple language.','অবস্থা':'Condition','AQI বেশি হলে কী করবেন?':'What to do when AQI is high','সংবেদনশীল হলে ভালোভাবে ফিট করা mask ব্যবহার ও দীর্ঘ সময় বাইরে পরিশ্রম কমানোর কথা ভাবুন। এটি চিকিৎসা পরামর্শ নয়।':'If you are sensitive, consider a well-fitted mask and reducing prolonged outdoor exertion. This is not medical advice.','তথ্য: Open-Meteo modelled air-quality forecast · Asia/Dhaka। এটি সরাসরি ground sensor reading নয়।':'Data: Open-Meteo modelled air-quality forecast · Asia/Dhaka. This is not a direct ground-sensor reading.',
 'ভ্রমণের আবহাওয়া বাংলাদেশ | SkyCastBD':'Travel Weather Bangladesh | SkyCastBD','ভ্রমণের আগে আবহাওয়া যাচাই করুন':'Check the weather before travelling','গন্তব্যের তাপমাত্রা, বৃষ্টি ও বাতাসের মান দেখে পরিকল্পনা করুন।':'Plan using destination temperature, rain and air quality.','সমুদ্রতীরে যাওয়ার আগে বৃষ্টি ও বাতাস দেখুন।':'Check rain and wind before going to the coast.','বৃষ্টি ও পাহাড়ি এলাকার পরিকল্পনার আগে forecast দেখুন।':'Check the forecast before planning rain and hill-area trips.','শহর ও উপকূলীয় ভ্রমণের আগে অবস্থা যাচাই করুন।':'Check conditions before city and coastal travel.','গরমের সময় ভ্রমণে তাপমাত্রা ও AQI দেখুন।':'Check temperature and AQI when travelling in hot weather.','ভ্রমণের দিন forecast আবার যাচাই করুন। পাহাড়, নদী বা সমুদ্রে জরুরি আবহাওয়ার ক্ষেত্রে সরকারি সতর্কতা ও স্থানীয় নির্দেশনা অনুসরণ করুন।':'Check the forecast again on your travel day. Follow official warnings and local guidance for hills, rivers and the sea.',
 'আবহাওয়া গাইড | SkyCastBD':'Weather Guides | SkyCastBD','বৃষ্টি, গরম ও বাতাসের মান নিয়ে সহজ বাংলায় ব্যবহারিক গাইড।':'Practical guides to rain, heat and air quality in simple language.','AQI পেজ দেখুন →':'See the AQI page →','ভ্রমণ আবহাওয়া →':'Travel weather →',
 'SkyCastBD বাংলাদেশের মানুষের প্রতিদিনের সিদ্ধান্তের জন্য সহজ বাংলায় আবহাওয়া, বৃষ্টি, গরম ও বাতাসের তথ্য উপস্থাপন করে। এটি একটি ব্যক্তিগত প্রকল্প এবং সরকারি আবহাওয়া সতর্কতার বিকল্প নয়।':'SkyCastBD presents weather, rain, heat and air information in simple language for everyday decisions in Bangladesh. It is a personal project and not a substitute for official weather warnings.',
 'মতামত, ভুল তথ্য বা ব্যবসায়িক প্রস্তাবের জন্য SkyCastBD Facebook Page-এ message করুন। ব্যবসায়িক email শীঘ্রই যোগ করা হবে।':'Message the SkyCastBD Facebook page with feedback, corrections or business proposals. A business email will be added soon.',
 'SkyCastBD বর্তমানে user account তৈরি করে না। শহর search-এর জন্য আপনার লেখা শহরের নাম geocoding service-এ পাঠানো হতে পারে। Analytics চালু হলে এই policy হালনাগাদ করা হবে।':'SkyCastBD does not currently create user accounts. City names you enter for search may be sent to a geocoding service. This policy will be updated if analytics are enabled.',
 'SkyCastBD-এর তথ্য forecastভিত্তিক এবং পরিবর্তন হতে পারে। জরুরি, দুর্যোগ, বিমান, নৌ, কৃষি বা জীবন-নিরাপত্তা সংক্রান্ত সিদ্ধান্তে শুধু এই website-এর ওপর নির্ভর করবেন না; সরকারি সতর্কতা অনুসরণ করুন।':'SkyCastBD information is forecast-based and can change. Do not rely only on this website for emergency, disaster, aviation, marine, agriculture or life-safety decisions; follow official warnings.',
 'তথ্যের উৎস ও পদ্ধতি':'Data sources and method','Weather forecast, geocoding ও modelled air-quality data Open-Meteo থেকে নেওয়া হয়। প্রতিটি পেজে source ও যাচাইয়ের সময় দেখানোর চেষ্টা করা হয়। AQI সরাসরি ground sensor reading নয়। তথ্য পাওয়া না গেলে পুরোনো sample মান দেখানো হয় না।':'Weather forecast, geocoding and modelled air-quality data come from Open-Meteo. Each page aims to show the source and check time. AQI is not a direct ground-sensor reading. Old sample values are not shown when data is unavailable.',
 'ফোরকাস্ট: আজকের আবহাওয়া সিদ্ধান্ত':'Forecast: today’s weather decision','ঢাকার সিদ্ধান্ত, বড় শহরের অবস্থা ও বৃষ্টির outlook এক পেজে।':'Dhaka’s decision, major-city conditions and rain outlook on one page.','ঢাকার তথ্য যাচাই করা হচ্ছে…':'Checking Dhaka data…','বড় শহরগুলো':'Major cities','তাপমাত্রা, বৃষ্টি ও modelled AQI।':'Temperature, rain and modelled AQI.','বৃষ্টির outlook':'Rain outlook',
 'SkyCastBD সম্পর্কে':'About SkyCastBD','বাংলাদেশের প্রতিদিনের সিদ্ধান্তের জন্য সহজ বাংলায় আবহাওয়া।':'Simple weather for everyday decisions in Bangladesh.','আমরা কী করি':'What we do','SkyCastBD ছাতা, পোশাক, গরম, বৃষ্টি ও বাতাসের মান নিয়ে প্রতিদিনের সিদ্ধান্ত সহজ করে। আমরা অপ্রমাণিত accuracy claim করি না; প্রতিটি forecast-এর উৎস ও যাচাইয়ের সময় দেখানো হয়।':'SkyCastBD simplifies daily decisions about umbrellas, clothing, heat, rain and air quality. We make no unproven accuracy claims; every forecast shows its source and check time.','কার জন্য':'Who it is for','ঢাকার commuter, student, job holder, পরিবার ও বাংলাদেশে ভ্রমণকারীদের জন্য।':'For Dhaka commuters, students, job holders, families and travellers in Bangladesh.','সীমাবদ্ধতা':'Limitations','এটি সরকারি আবহাওয়া সতর্কতার বিকল্প নয়। জরুরি পরিস্থিতিতে সরকারি নির্দেশনা অনুসরণ করুন।':'This is not a substitute for official weather warnings. Follow official guidance in emergencies.',
 'মতামত, ভুল তথ্য, sponsorship বা business প্রস্তাবের জন্য যোগাযোগ করুন।':'Contact us with feedback, corrections, sponsorship or business proposals.','সবচেয়ে দ্রুত যোগাযোগের মাধ্যম।':'The fastest way to contact us.','Message করুন':'Send a message','Sponsorship, affiliate ও weather widget নিয়ে প্রস্তাব পাঠাতে পারেন।':'Send proposals about sponsorship, affiliates and weather widgets.','Business email শীঘ্রই যোগ করা হবে।':'A business email will be added soon.','কোনো তথ্য ভুল মনে হলে শহর, সময় ও screenshotসহ জানান।':'If information looks wrong, send the city, time and a screenshot.',
 'স্টোর শীঘ্রই আসছে':'Store coming soon','আবহাওয়া-ভিত্তিক দরকারি পণ্য নিয়ে আমরা যাচাই করে এগোচ্ছি।':'We are carefully validating useful weather-based products.','বৃষ্টির essentials':'Rain essentials','ছাতা ও rain protection নিয়ে curated recommendation আসতে পারে।':'Curated umbrella and rain-protection recommendations may come.','গরম ও বাতাস':'Heat and air','Portable fan, mask ও air-quality related পণ্য যাচাই করা হবে।':'Portable fans, masks and air-quality products will be validated.','ভ্রমণ essentials':'Travel essentials','ভ্রমণের আবহাওয়া অনুযায়ী দরকারি জিনিসের তালিকা।':'Essential items based on travel weather.','এখন কোনো order নেওয়া হচ্ছে না':'No orders are being taken yet','Product, দাম, delivery, refund ও payment প্রক্রিয়া প্রস্তুত না হওয়া পর্যন্ত checkout চালু করা হবে না। ভবিষ্যতে affiliate link থাকলে তা স্পষ্টভাবে জানানো হবে।':'Checkout will not launch until products, pricing, delivery, refunds and payments are ready. Any future affiliate links will be clearly disclosed.',
 'SkyCastBD বর্তমানে user account তৈরি করে না। শহর search-এর জন্য লেখা শহরের নাম geocoding service-এ পাঠানো হতে পারে। Analytics চালু হলে policy হালনাগাদ করা হবে।':'SkyCastBD does not currently create user accounts. City names entered for search may be sent to a geocoding service. The policy will be updated if analytics are enabled.','তথ্য forecastভিত্তিক এবং পরিবর্তন হতে পারে। জরুরি সিদ্ধান্তে সরকারি সতর্কতা অনুসরণ করুন।':'Information is forecast-based and can change. Follow official warnings for urgent decisions.',
 'ব্লগ ও আবহাওয়া গাইড':'Blog and weather guides','বৃষ্টি, গরম, AQI ও ভ্রমণ নিয়ে সহজ বাংলায় ব্যবহারিক লেখা।':'Practical writing on rain, heat, AQI and travel in simple language.','সর্বশেষ গাইডগুলো Blog পেজে পাবেন।':'Find the latest guides on the blog page.','এই পুরোনো article linkটি নতুন Blog কাঠামোতে সরানো হয়েছে।':'This old article link has moved to the new blog structure.','Blog দেখুন':'View the blog'
 };
 function apply(){if(document.documentElement.lang!=='en')return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{const s=n.textContent.trim();if(map[s])n.textContent=n.textContent.replace(s,map[s])});if(map[document.title])document.title=map[document.title]}
 document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,150)});new MutationObserver(()=>setTimeout(apply,70)).observe(document.body,{childList:true,subtree:true});apply();
})();

// Remaining English labels
(function(){function apply(){if(document.documentElement.lang!=='en')return;document.querySelectorAll('.mini b').forEach(e=>{if(['বাতাস','বাতাসের মান'].includes(e.textContent.trim()))e.textContent='Air Quality'});document.querySelectorAll('button').forEach(b=>{if(b.getAttribute('aria-label')==='দিন ও রাতের মোড বদলান')b.setAttribute('aria-label','Toggle day and night mode');if(b.getAttribute('aria-label')==='Language / ভাষা')b.setAttribute('aria-label','Language')})}
document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,180)});new MutationObserver(()=>setTimeout(apply,90)).observe(document.body,{childList:true,subtree:true});apply()})();

// News page English
(function(){const map={'সংবাদ':'News','প্রতিদিনের আপডেট':'Daily update','আজকের আবহাওয়া সংবাদ':'Today’s weather news','ঢাকা ও বাংলাদেশের আবহাওয়া, বৃষ্টি ও বাতাসের মান নিয়ে প্রতিদিনের সংক্ষিপ্ত আপডেট।':'A daily brief on weather, rain and air quality in Dhaka and Bangladesh.','আজকের আপডেট তৈরি হচ্ছে…':'Preparing today’s update…','সকাল':'Morning','বের হওয়ার সিদ্ধান্ত':'Going-out decision','ছাতা, পোশাক ও মাস্ক নিয়ে দিনের শুরুতেই সিদ্ধান্ত নিন।':'Decide on umbrella, clothing and mask at the start of the day.','ঢাকার সিদ্ধান্ত →':'Dhaka decision →','বৃষ্টির নজরদারি':'Rain watch','আজ ও আগামীকাল কোন শহরে বৃষ্টির সম্ভাবনা বেশি দেখুন।':'See which cities have higher rain probability today and tomorrow.','বৃষ্টির আপডেট →':'Rain update →','AQI খারাপ হলে বাইরে বের হওয়ার আগে সতর্ক হোন।':'Be careful before going out when AQI is poor.','AQI আপডেট →':'AQI update →','প্রতিদিন সকালে আপডেট পেতে':'Get updates every morning','SkyCastBD Facebook Page follow করুন। প্রতিদিনের আবহাওয়া সিদ্ধান্ত সেখানে প্রকাশের ব্যবস্থা করা হচ্ছে।':'Follow the SkyCastBD Facebook page. Daily weather decisions are being prepared for publication there.','Facebook follow করুন':'Follow on Facebook','আপডেটের সময়':'Update time','শেয়ার করুন':'Share','পরিবার ও বন্ধুদের আজকের আবহাওয়া সিদ্ধান্ত জানান।':'Share today’s weather decision with family and friends.','Facebook-এ শেয়ার →':'Share on Facebook →','আগের আপডেট':'Previous updates','প্রতিদিনের আপডেট সংরক্ষণের ব্যবস্থা শীঘ্রই যোগ হবে।':'Daily update archive coming soon.','গাইড পড়ুন →':'Read guides →','আজকের আপডেট':'Today’s update','ঢাকার সিদ্ধান্ত, বৃষ্টি ও বাতাসের মান এক পেজে প্রতিদিনের আপডেট আকারে দেখুন।':'See Dhaka’s decision, rain and air quality as a daily update on one page.','আজকের আপডেট পড়ুন':'Read today’s update'};
function apply(){if(document.documentElement.lang!=='en')return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{const s=n.textContent.trim();if(map[s])n.textContent=n.textContent.replace(s,map[s])})}
document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,200)});new MutationObserver(()=>setTimeout(apply,100)).observe(document.body,{childList:true,subtree:true});apply()})();

// ===== Live location hero card: clock, Bangla/English/Hijri dates, weather, animated search =====
(function(){
 const card=document.getElementById('liveCard');if(!card)return;
 const $id=id=>document.getElementById(id);
 const en=()=>document.documentElement.lang==='en';
 const num=n=>en()?String(n):bn(n);
 const state={lat:23.8103,lon:90.4125,name:en()?'Dhaka':'ঢাকা',sub:en()?'Bangladesh':'বাংলাদেশ',tz:'Asia/Dhaka',timer:null,refresh:null,searchSeq:0,geoNote:''};

 // Bangladesh revised civil calendar (2019): 1 Boishakh = 14 April;
 // Boishakh–Ashwin 31 days, Kartik–Magh 30, Falgun 29 (30 in leap year), Choitro 30.
 const BN_MONTHS=['বৈশাখ','জ্যৈষ্ঠ','আষাঢ়','শ্রাবণ','ভাদ্র','আশ্বিন','কার্তিক','অগ্রহায়ণ','পৌষ','মাঘ','ফাল্গুন','চৈত্র'];
 const EN_BN_MONTHS=['Boishakh','Joishtho','Asharh','Srabon','Bhadro','Ashwin','Kartik','Ogrohayon','Poush','Magh','Falgun','Choitro'];
 function banglaDate(y,m,d){
   const leap=yy=>(yy%4===0&&yy%100!==0)||yy%400===0;
   let startYear=(m>4||(m===4&&d>=14))?y:y-1;
   const start=Date.UTC(startYear,3,14);
   let diff=Math.round((Date.UTC(y,m-1,d)-start)/86400000);
   const lengths=[31,31,31,31,31,31,30,30,30,30,leap(startYear+1)?30:29,30];
   let i=0;while(diff>=lengths[i]){diff-=lengths[i];i++}
   return{day:diff+1,month:i,year:startYear-593};
 }
 function ymdInTz(tz){
   const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
   const get=t=>+parts.find(p=>p.type===t).value;
   return{y:get('year'),m:get('month'),d:get('day')};
 }
 function tickClock(){
   try{
     const now=new Date();
     if(en()){$id('liveClock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:state.tz,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(now)}
     else{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:state.tz,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(now);const g=t=>parts.find(p=>p.type===t).value;const H=+g('hour')%24;const period=H<5?'রাত':H<12?'সকাল':H<16?'দুপুর':H<19?'বিকেল':'রাত';const h12=H%12||12;$id('liveClock').textContent=`${bn(h12)}:${bn(g('minute'))}:${bn(g('second'))} ${period}`}
     $id('liveWeekday').textContent=new Intl.DateTimeFormat(en()?'en-GB':'bn-BD',{timeZone:state.tz,weekday:'long'}).format(now);
     const{y,m,d}=ymdInTz(state.tz);
     const noon=new Date(Date.UTC(y,m-1,d,12));
     const bd=banglaDate(y,m,d);
     $id('liveDateBn').textContent=en()?`${bd.day} ${EN_BN_MONTHS[bd.month]} ${bd.year}` :`${bn(bd.day)} ${BN_MONTHS[bd.month]} ${bn(bd.year)}`;
     $id('liveDateEn').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(noon);
     let hijri='';
     try{
       const parts=new Intl.DateTimeFormat(en()?'en-u-ca-islamic-umalqura':'bn-BD-u-ca-islamic-umalqura',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).formatToParts(noon);
       const get=t=>(parts.find(p=>p.type===t)||{}).value||'';
       hijri=en()?`${get('day')} ${get('month')} ${get('year')}` :`${get('day')} ${get('month')} ${get('year')}`;
     }catch(e){hijri='—'}
     $id('liveDateHijri').textContent=hijri;
   }catch(e){/* keep previous values */}
 }
 function iconFor(code,isDay){
   if(code===0)return isDay?'☀️':'🌙';
   if(code===1||code===2)return isDay?'🌤️':'☁️';
   if(code===3)return'☁️';
   if(code===45||code===48)return'🌫️';
   if(code>=51&&code<=57)return'🌦️';
   if(code>=61&&code<=67)return'🌧️';
   if(code>=71&&code<=77)return'❄️';
   if(code>=80&&code<=82)return'🌦️';
   if(code>=95)return'⛈️';
   return'🌤️';
 }
 function setStatus(msg){$id('liveStatus').textContent=msg}
 async function loadLiveWeather(){
   card.classList.add('is-loading');
   try{
     const u=`https://api.open-meteo.com/v1/forecast?latitude=${state.lat}&longitude=${state.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=2`;
     const r=await fetch(u);if(!r.ok)throw new Error('weather');
     const w=await r.json();
     if(w.timezone)state.tz=w.timezone;
     const c=w.current;
     $id('livePlace').textContent=state.name;
     $id('livePlaceSub').textContent=state.sub;
     $id('liveTemp').textContent=num(fmt(c.temperature_2m));
     const condEn={0:'Clear sky',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Fog'};$id('liveCond').textContent=en()?(condEn[c.weather_code]||(c.weather_code>=95?'Thunderstorms':c.weather_code>=80?'Rain showers':c.weather_code>=51?'Rain':'Changeable weather')):condition(c.weather_code);
     $id('liveIcon').textContent=iconFor(c.weather_code,c.is_day);
     const max=w.daily.temperature_2m_max[0],min=w.daily.temperature_2m_min[0];
     $id('liveRange').textContent=en()?`Today ${fmt(min)}° – ${fmt(max)}°C`:`আজ ${bn(fmt(min))}° – ${bn(fmt(max))}°C`;
     const chips=en()
       ?[['Feels like',fmt(c.apparent_temperature)+'°C'],['Humidity',fmt(c.relative_humidity_2m)+'%'],['Wind',fmt(c.wind_speed_10m)+' km/h'],['Rain chance',fmt(w.daily.precipitation_probability_max[0])+'%']]
       :[['অনুভূত',bn(fmt(c.apparent_temperature))+'°C'],['আর্দ্রতা',bn(fmt(c.relative_humidity_2m))+'%'],['বাতাস',bn(fmt(c.wind_speed_10m))+' কিমি/ঘণ্টা'],['বৃষ্টির সম্ভাবনা',bn(fmt(w.daily.precipitation_probability_max[0]))+'%']];
     $id('liveChips').innerHTML=chips.map(([k,v])=>`<span class="live-chip">${k} <b>${v}</b></span>`).join('');
     let upd;
     if(en()){upd=new Intl.DateTimeFormat('en-GB',{timeZone:state.tz,hour:'numeric',minute:'2-digit',hour12:true}).format(new Date())}
     else{const pp=new Intl.DateTimeFormat('en-GB',{timeZone:state.tz,hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const gg=t=>pp.find(x=>x.type===t).value;const HH=+gg('hour')%24;upd=`${bn(HH%12||12)}:${bn(gg('minute'))} ${HH<5?'রাত':HH<12?'সকাল':HH<16?'দুপুর':HH<19?'বিকেল':'রাত'}`}
     setStatus(state.geoNote||(en()?`Live · Open-Meteo · Updated ${upd}`:`লাইভ · Open-Meteo · আপডেট ${upd}`));
     if(window.__skycastFx)window.__skycastFx({code:c.weather_code,temp:c.temperature_2m,wind:c.wind_speed_10m,isDay:c.is_day});
     tickClock();
   }catch(e){
     setStatus(en()?'Live data is unavailable right now.':'এই মুহূর্তে লাইভ তথ্য পাওয়া যাচ্ছে না।');
     $id('liveCond').textContent=en()?'Please try again shortly':'কিছুক্ষণ পরে আবার চেষ্টা করুন';
   }finally{card.classList.remove('is-loading')}
 }
 function scheduleRefresh(){clearInterval(state.refresh);state.refresh=setInterval(loadLiveWeather,10*60*1000)}
 function persistPlace(source){try{localStorage.setItem('skycast-place',JSON.stringify({lat:state.lat,lon:state.lon,name:state.name,sub:state.sub,source,at:Date.now()}))}catch(e){}}
 function syncDecision(){if(window.__skycastDecision)window.__skycastDecision(state.lat,state.lon,state.name)}
 async function reverseName(lat,lon){
   try{
     const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=${en()?'en':'bn'}&zoom=10`);
     if(r.ok){const j=await r.json();const a=j.address||{};
       const place=a.city||a.town||a.village||a.county||j.name||'';
       const sub=[a.state,a.country].filter(Boolean).filter((v,i,arr)=>arr.indexOf(v)===i&&v!==place).join(' · ');
       if(place)return{name:place,sub:sub||a.country||''}}
   }catch(e){}
   try{
     const r=await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${en()?'en':'bn'}`);
     if(r.ok){const j=await r.json();
       const place=j.city||j.locality||j.principalSubdivision||'';
       const sub=[j.principalSubdivision,j.countryName].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i&&v!==place).join(' · ');
       if(place)return{name:place,sub:sub||j.countryName||''}}
   }catch(e){}
   let best=null,bestD=1e9;
   CITIES.forEach(c=>{const d=Math.hypot(c.lat-lat,c.lon-lon);if(d<bestD){bestD=d;best=c}});
   if(best&&bestD<0.6)return{name:en()?best.en:best.name,sub:en()?'Bangladesh':'বাংলাদেশ'};
   return{name:en()?'Your location':'আপনার অবস্থান',sub:en()?'Live location':'লাইভ লোকেশন'};
 }
 function geoError(err,manual){
   const denied=err&&err.code===1,timeout=err&&err.code===3;
   state.geoNote=denied
     ?(manual
       ?(en()?'Location is blocked in your browser — tap the lock/site-settings icon in the address bar, allow Location, then tap the target again.':'ব্রাউজারে লোকেশন বন্ধ আছে — address bar-এর lock/site settings থেকে Location Allow করে আবার টার্গেট আইকনে চাপ দিন।')
       :(en()?'Location permission off — showing Dhaka. Tap the target icon to allow it.':'লোকেশনের অনুমতি বন্ধ — ঢাকা দেখানো হচ্ছে। টার্গেট আইকনে চাপ দিয়ে অনুমতি দিন।'))
     :timeout
       ?(en()?'Location timed out — showing Dhaka. Tap the target icon to try again.':'লোকেশন পেতে সময় শেষ — ঢাকা দেখানো হচ্ছে। আবার টার্গেট আইকনে চাপ দিন।')
       :(en()?'Location unavailable — showing Dhaka. Tap the target icon to try again.':'লোকেশন পাওয়া যাচ্ছে না — ঢাকা দেখানো হচ্ছে। আবার টার্গেট আইকনে চাপ দিন।');
   $id('livePlace').textContent=state.name;$id('livePlaceSub').textContent=state.sub;
   setStatus(state.geoNote);
 }
 function useMyLocation(manual){
   if(!navigator.geolocation){state.geoNote=en()?'Location is not supported in this browser — showing Dhaka.':'এই ব্রাউজারে লোকেশন সাপোর্ট নেই — ঢাকা দেখানো হচ্ছে।';setStatus(state.geoNote);return}
   $id('livePlaceSub').textContent=en()?'Finding your location…':'আপনার লোকেশন খোঁজা হচ্ছে…';
   if(manual)setStatus(en()?'Asking your browser for location…':'ব্রাউজারের কাছে লোকেশনের অনুমতি চাওয়া হচ্ছে…');
   const onOk=async pos=>{
     state.lat=+pos.coords.latitude.toFixed(4);state.lon=+pos.coords.longitude.toFixed(4);
     const place=await reverseName(state.lat,state.lon);
     state.name=place.name;state.sub=place.sub;state.geoNote='';persistPlace('geo');syncDecision();
     loadLiveWeather();scheduleRefresh();
   };
   const tryLowAccuracy=err=>{
     if(err&&err.code===1){geoError(err,manual);return}
     navigator.geolocation.getCurrentPosition(onOk,e2=>geoError(e2,manual),
       {enableHighAccuracy:false,timeout:8000,maximumAge:60000});
   };
   navigator.geolocation.getCurrentPosition(onOk,tryLowAccuracy,
     {enableHighAccuracy:true,timeout:10000,maximumAge:0});
 }
 // Animated expanding search
 const searchBtn=$id('liveSearchBtn'),searchBox=$id('liveSearchBox'),input=$id('liveSearchInput'),results=$id('liveResults');
 let debounce=null;
 function toggleSearch(force){
   const open=typeof force==='boolean'?force:!searchBox.classList.contains('open');
   if(open){searchBox.hidden=false;void searchBox.offsetHeight;searchBox.classList.add('open');setTimeout(()=>input.focus(),260)}
   else{searchBox.classList.remove('open');setTimeout(()=>{if(!searchBox.classList.contains('open'))searchBox.hidden=true},480)}
   searchBtn.setAttribute('aria-expanded',String(open));
 }
 searchBtn.addEventListener('click',()=>toggleSearch());
 $id('liveLocateBtn').addEventListener('click',()=>useMyLocation(true));
 let activeIdx=-1;
 function setActive(idx){
   const rows=[...results.querySelectorAll('.live-result')];
   if(!rows.length){activeIdx=-1;return}
   activeIdx=(idx+rows.length)%rows.length;
   rows.forEach((r,i)=>r.classList.toggle('active',i===activeIdx));
   rows[activeIdx].scrollIntoView({block:'nearest'});
 }
 input.addEventListener('keydown',e=>{
   if(e.key==='Escape'){toggleSearch(false);searchBtn.focus()}
   else if(e.key==='ArrowDown'){e.preventDefault();setActive(activeIdx+1)}
   else if(e.key==='ArrowUp'){e.preventDefault();setActive(activeIdx-1)}
   else if(e.key==='Enter'){const rows=results.querySelectorAll('.live-result');const target=rows[activeIdx]||rows[0];if(target)target.click()}
 });
 document.addEventListener('click',e=>{
   if(searchBox.classList.contains('open')&&!card.contains(e.target))toggleSearch(false);
 });
 input.addEventListener('input',()=>{
   clearTimeout(debounce);
   const q=input.value.trim();
   if(q.length<2){results.innerHTML='';return}
   debounce=setTimeout(async()=>{
     const seq=++state.searchSeq;
     results.innerHTML=`<p class="live-search-note">${en()?'Searching…':'খোঁজা হচ্ছে…'}</p>`;
     try{
       const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=20&language=${en()?'en':'bn'}&format=json`);
       const j=await r.json();
       if(seq!==state.searchSeq)return;
       let items=j.results||[];
       const ALIASES={
         'india':['New Delhi','Delhi','India',28.6139,77.2090],'ভারত':['নতুন দিল্লি','দিল্লি','ভারত',28.6139,77.2090],
         'nepal':['Kathmandu','Bagmati Province','Nepal',27.7103,85.3222],'নেপাল':['কাঠমান্ডু','বাগমতী','নেপাল',27.7103,85.3222],
         'usa':['Washington, D.C.','District of Columbia','United States',38.9072,-77.0369],
         'united states':['Washington, D.C.','District of Columbia','United States',38.9072,-77.0369],
         'america':['New York','New York','United States',40.7128,-74.0060],
         'uk':['London','England','United Kingdom',51.5074,-0.1278],'england':['London','England','United Kingdom',51.5074,-0.1278],
         'uae':['Dubai','Dubai','United Arab Emirates',25.2048,55.2708],
         'saudi arabia':['Riyadh','Riyadh','Saudi Arabia',24.7136,46.6753],'saudi':['Riyadh','Riyadh','Saudi Arabia',24.7136,46.6753],
         'malaysia':['Kuala Lumpur','Kuala Lumpur','Malaysia',3.1390,101.6869],
         'singapore':['Singapore','Singapore','Singapore',1.3521,103.8198],
         'thailand':['Bangkok','Bangkok','Thailand',13.7563,100.5018],
         'pakistan':['Islamabad','Islamabad','Pakistan',33.7294,73.0931],
         'china':['Beijing','Beijing','China',39.9042,116.4074],
         'japan':['Tokyo','Tokyo','Japan',35.6762,139.6503],
         'australia':['Sydney','New South Wales','Australia',-33.8688,151.2093],
         'canada':['Toronto','Ontario','Canada',43.6532,-79.3832],
         'qatar':['Doha','Doha','Qatar',25.2854,51.5310],
         'kuwait':['Kuwait City','Al Asimah','Kuwait',29.3759,47.9774],
         'oman':['Muscat','Muscat','Oman',23.5880,58.3829],
         'sri lanka':['Colombo','Western Province','Sri Lanka',6.9271,79.8612],
         'maldives':['Malé','Malé','Maldives',4.1755,73.5093],
         'bhutan':['Thimphu','Thimphu','Bhutan',27.4728,89.6393],
         'myanmar':['Yangon','Yangon','Myanmar',16.8409,96.1735]
       };
       const alias=ALIASES[q.toLowerCase()];
       if(alias){items=items.filter(x=>!(x.name||'').toLowerCase().match(/^(india|nepal)$/)||x.admin1);items=[{name:alias[0],admin1:alias[1],country:alias[2],latitude:alias[3],longitude:alias[4],country_code:'XX',population:99999999,__alias:true},...items]}
       const seen=new Set();items=items.filter(x=>{const k=(x.name||'').toLowerCase()+'|'+(x.admin1||'')+'|'+(x.country_code||'');if(seen.has(k))return false;seen.add(k);return true});
       items.sort((a,b)=>((b.__alias?1:0)-(a.__alias?1:0))||((b.population||0)-(a.population||0)));items=items.slice(0,10);
       if(!items.length){results.innerHTML=`<p class="live-search-note">${en()?'No place found. Try the English name.':'জায়গাটি পাওয়া যায়নি। ইংরেজি নাম দিয়ে চেষ্টা করুন।'}</p>`;return}
       activeIdx=-1;results.innerHTML=items.map((x,i)=>`<button type="button" class="live-result" role="option" style="animation-delay:${i*55}ms" data-i="${i}"><span>${x.name}</span><small>${[x.admin1,x.country].filter(Boolean).join(' · ')}</small></button>`).join('');
       results.querySelectorAll('.live-result').forEach(b=>b.addEventListener('click',()=>{
         const x=items[+b.dataset.i];
         state.lat=x.latitude;state.lon=x.longitude;state.name=x.name;
         state.sub=[x.admin1,x.country].filter(Boolean).join(' · ');state.geoNote='';
         toggleSearch(false);input.value='';results.innerHTML='';persistPlace('search');syncDecision();
         loadLiveWeather();scheduleRefresh();
       }));
     }catch(e){if(seq===state.searchSeq)results.innerHTML=`<p class="live-search-note">${en()?'Search is unavailable right now.':'সার্চ এখন কাজ করছে না।'}</p>`}
   },350);
 });
 // Init: Dhaka instantly, then ask browser for live location (user-requested behaviour)
 document.querySelectorAll('.live-date-label').forEach((el,i)=>{el.textContent=en()?['Bangla','English','Hijri'][i]:['বাংলা','English','হিজরি'][i]});
 tickClock();state.timer=setInterval(tickClock,1000);
 let restored=false;
 try{const saved=JSON.parse(localStorage.getItem('skycast-place')||'null');
   if(saved&&saved.lat&&Date.now()-saved.at<6*60*60*1000){state.lat=saved.lat;state.lon=saved.lon;state.name=saved.name;state.sub=saved.sub;restored=saved.source==='search';if(restored)syncDecision()}}catch(e){}
 loadLiveWeather();scheduleRefresh();
 if(!restored)useMyLocation(false);
})();

// ===== Hero subtitle typewriter (grapheme-aware, no layout shift) =====
(function(){
 const el=document.getElementById('heroSubtitle');if(!el)return;
 const isEn=document.documentElement.lang==='en';
 const full=isEn?(el.dataset.en||el.textContent.trim()):el.textContent.trim();
 el.setAttribute('aria-label',full);
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=full;return}
 el.style.minHeight=el.offsetHeight+'px';
 const textSpan=document.createElement('span');textSpan.setAttribute('aria-hidden','true');
 const cursor=document.createElement('span');cursor.className='type-cursor';cursor.setAttribute('aria-hidden','true');
 el.textContent='';el.append(textSpan,cursor);
 let parts;
 try{parts=[...new Intl.Segmenter(isEn?'en':'bn',{granularity:'grapheme'}).segment(full)].map(x=>x.segment)}
 catch(e){parts=Array.from(full)}
 let i=0;
 function step(){
   if(i<parts.length){
     textSpan.textContent+=parts[i++];
     const ch=parts[i-1];
     setTimeout(step,ch===' '||ch==='—'?130:ch==='।'||ch===','||ch==='.'?240:58);
   }else{
     cursor.classList.add('done');
     setTimeout(()=>{cursor.remove();el.style.minHeight=''},3800);
   }
 }
 setTimeout(step,350);
})();

// ===== Weather-reactive hero animation (canvas, performance-safe) =====
(function(){
 const canvas=document.getElementById('weatherFx');if(!canvas)return;
 const hero=document.getElementById('heroSection');
 if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const ctx=canvas.getContext('2d');
 let W=0,H=0,dpr=1,mode='clear',windy=false,particles=[],raf=null,running=false,t0=performance.now();
 const isMobile=()=>window.innerWidth<640;
 function resize(){
   dpr=Math.min(window.devicePixelRatio||1,1.5);
   W=hero.clientWidth;H=hero.clientHeight;
   canvas.width=W*dpr;canvas.height=H*dpr;
   ctx.setTransform(dpr,0,0,dpr,0,0);
   seed();
 }
 function count(base){return Math.round(base*(isMobile()?0.55:1)*Math.min(1.4,Math.max(.6,W/1200)))}
 function seed(){
   particles=[];
   const rnd=(a,b)=>a+Math.random()*(b-a);
   if(mode==='rain'){for(let i=0;i<count(110);i++)particles.push({x:rnd(0,W),y:rnd(-H,H),l:rnd(14,30),v:rnd(9,16),o:rnd(.12,.4)})}
   else if(mode==='cold'){for(let i=0;i<count(80);i++)particles.push({x:rnd(0,W),y:rnd(-H,H),r:rnd(1,3.4),v:rnd(.35,1.1),ph:rnd(0,6.28),o:rnd(.35,.9)})}
   else if(mode==='heat'){for(let i=0;i<count(46);i++)particles.push({x:rnd(0,W),y:rnd(0,H),r:rnd(1.4,4),v:rnd(.4,1.2),ph:rnd(0,6.28),o:rnd(.25,.7)})}
   else if(mode==='cloudy'){for(let i=0;i<count(10);i++)particles.push({x:rnd(-200,W),y:rnd(0,H*.7),r:rnd(55,135),v:rnd(.12,.35),o:rnd(.035,.085)})}
   else{for(let i=0;i<count(52);i++)particles.push({x:rnd(0,W),y:rnd(0,H),r:rnd(1.6,3.8),v:rnd(.35,.95),ph:rnd(0,6.28),o:rnd(.4,.9)})}
   if(windy){for(let i=0;i<count(14);i++)particles.push({wind:true,x:rnd(-300,W),y:rnd(20,H-40),len:rnd(120,260),v:rnd(2.2,4.6),ph:rnd(0,6.28),o:rnd(.3,.58)})}
 }
 function draw(now){
   if(!running)return;
   const t=(now-t0)/1000;
   ctx.clearRect(0,0,W,H);
   // soft sun / glow
   if(mode==='clear'||mode==='heat'){
     const gx=W*.86,gy=H*.14,gr=Math.max(W,H)*.42;
     const g=ctx.createRadialGradient(gx,gy,0,gx,gy,gr);
     const warm=mode==='heat';
     g.addColorStop(0,warm?'rgba(251,191,36,.46)':'rgba(253,224,71,.40)');
     g.addColorStop(.45,warm?'rgba(249,115,22,.16)':'rgba(56,189,248,.12)');
     g.addColorStop(1,'rgba(255,255,255,0)');
     ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
     if(warm){ // gentle rays
       ctx.save();ctx.translate(gx,gy);ctx.rotate(t*.03);
       ctx.strokeStyle='rgba(251,191,36,.14)';ctx.lineWidth=10;ctx.lineCap='round';
       for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(56,0);ctx.lineTo(120+Math.sin(t*1.4+i)*14,0);ctx.stroke()}
       ctx.restore();
     }
   }
   for(const p of particles){
     if(p.wind){ // smooth zigzag wind streak
       p.x+=p.v;if(p.x-p.len>W){p.x=-40;p.y=20+Math.random()*(H-60)}
       ctx.beginPath();
       for(let s=0;s<=24;s++){
         const px=p.x-p.len+(p.len*s/24);
         const py=p.y+Math.sin(s/24*Math.PI*3+p.ph+t*2.2)*7*(s/24);
         s===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
       }
       const grad=ctx.createLinearGradient(p.x-p.len,0,p.x,0);
       grad.addColorStop(0,'rgba(255,255,255,0)');
       grad.addColorStop(.55,`rgba(255,255,255,${p.o})`);
       grad.addColorStop(1,'rgba(255,255,255,0)');
       ctx.strokeStyle=grad;ctx.lineWidth=2.6;ctx.lineCap='round';ctx.stroke();
       continue;
     }
     if(mode==='rain'){
       p.y+=p.v;p.x+=p.v*.22;
       if(p.y>H+40){p.y=-40;p.x=Math.random()*W}
       ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.l*.22,p.y-p.l);
       ctx.strokeStyle=`rgba(186,230,253,${p.o})`;ctx.lineWidth=1.4;ctx.lineCap='round';ctx.stroke();
     }else if(mode==='cold'){
       p.y+=p.v;p.x+=Math.sin(t+p.ph)*.35;
       if(p.y>H+10){p.y=-10;p.x=Math.random()*W}
       ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);
       ctx.fillStyle=`rgba(240,249,255,${p.o})`;ctx.fill();
     }else if(mode==='heat'){
       p.y-=p.v;p.x+=Math.sin(t*1.6+p.ph)*.6;
       if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
       ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);
       ctx.fillStyle=`rgba(251,191,36,${p.o})`;ctx.fill();
     }else if(mode==='cloudy'){
       p.x+=p.v;if(p.x-p.r>W){p.x=-p.r;p.y=Math.random()*H*.75}
       const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
       g.addColorStop(0,`rgba(226,232,240,${p.o})`);g.addColorStop(1,'rgba(226,232,240,0)');
       ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*.42,0,0,6.29);ctx.fill();
     }else{ // clear sparkles
       p.y-=p.v*.4;p.x+=Math.sin(t+p.ph)*.25;
       if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
       const tw=.55+.45*Math.sin(t*2+p.ph);
       ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.29);
       ctx.fillStyle=`rgba(255,255,255,${p.o*tw})`;ctx.fill();
     }
   }
   raf=requestAnimationFrame(draw);
 }
 function start(){if(running)return;running=true;t0=performance.now();raf=requestAnimationFrame(draw)}
 function stop(){running=false;if(raf)cancelAnimationFrame(raf)}
 window.__skycastFx=function(w){
   const code=w.code,temp=w.temp;
   windy=w.wind>=22;
   if((code>=51&&code<=82)||code>=95)mode='rain';
   else if((code>=71&&code<=77)||temp<=14)mode='cold';
   else if(temp>=32)mode='heat';
   else if([1,2,3,45,48].includes(code))mode='cloudy';
   else mode='clear';
   hero.dataset.weather=mode;
   seed();start();
 };
 resize();
 let rz;window.addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(resize,180)});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 if('IntersectionObserver' in window){
   new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start():stop()),{threshold:.02}).observe(hero);
 }
 start();
})();
