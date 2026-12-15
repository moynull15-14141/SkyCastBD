const CITIES=[
{name:'ঢাকা',en:'Dhaka',lat:23.8103,lon:90.4125},{name:'চট্টগ্রাম',en:'Chattogram',lat:22.3569,lon:91.7832},
{name:'খুলনা',en:'Khulna',lat:22.8456,lon:89.5403},{name:'রাজশাহী',en:'Rajshahi',lat:24.3745,lon:88.6042},
{name:'সিলেট',en:'Sylhet',lat:24.9045,lon:91.8611},{name:'বরিশাল',en:'Barishal',lat:22.7010,lon:90.3535},
{name:'রংপুর',en:'Rangpur',lat:25.7439,lon:89.2752},{name:'ময়মনসিংহ',en:'Mymensingh',lat:24.7471,lon:90.4203},
{name:'কক্সবাজার',en:"Cox's Bazar",lat:21.9162,lon:92.1018},{name:'কুমিল্লা',en:'Cumilla',lat:23.4607,lon:91.1809}
];
const $=s=>document.querySelector(s);const fmt=(n,d=0)=>Number.isFinite(n)?n.toFixed(d):'—';
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function condition(code){if(code===0)return'পরিষ্কার আকাশ';if([1,2].includes(code))return'আংশিক মেঘলা';if(code===3)return'মেঘলা';if([45,48].includes(code))return'কুয়াশা';if(code>=51&&code<=67)return'বৃষ্টি';if(code>=80&&code<=82)return'বৃষ্টির ঝাপটা';if(code>=95)return'বজ্রসহ বৃষ্টি';return'পরিবর্তনশীল আবহাওয়া'}
function aqiLabel(a){if(a<=50)return['ভালো',''];if(a<=100)return['মাঝারি',''];if(a<=150)return['সংবেদনশীলদের জন্য অস্বাস্থ্যকর','warn'];if(a<=200)return['অস্বাস্থ্যকর','bad'];return['খুব অস্বাস্থ্যকর','bad']}
async function weather(lat,lon){const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Asia%2FDhaka&forecast_days=7`;const r=await fetch(u);if(!r.ok)throw new Error('weather');return r.json()}
async function aqi(lat,lon){const u=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5&hourly=us_aqi&timezone=Asia%2FDhaka&forecast_days=2`;const r=await fetch(u);if(!r.ok)throw new Error('aqi');return r.json()}
function cityUrl(c){return `/city.html?name=${encodeURIComponent(c.name)}&en=${encodeURIComponent(c.en)}&lat=${c.lat}&lon=${c.lon}`}
async function loadDecision(){const el=$('#decision');if(!el)return;try{const [w,a]=await Promise.all([weather(23.8103,90.4125),aqi(23.8103,90.4125)]);const rain=w.daily.precipitation_probability_max[0];const max=w.daily.temperature_2m_max[0],min=w.daily.temperature_2m_min[0];const aq=a.current.us_aqi;const [label]=aqiLabel(aq);const umbrella=rain>=50?'ছাতা সঙ্গে নিন':rain>=20?'ছোট ছাতা সঙ্গে রাখুন':'বৃষ্টির জন্য ছাতা দরকার হওয়ার সম্ভাবনা কম';const verdict=rain>=50?'আজ ছাতা সঙ্গে নিয়ে বের হোন।':aq>150?'আজ বৃষ্টির চেয়ে বাতাসের মানের দিকে বেশি নজর দিন।':min<=16?'আজ সকালে হালকা গরম পোশাক সুবিধাজনক হবে।':'আজ বের হওয়ার আগে তাপমাত্রা ও বাতাসের অবস্থা দেখে নিন।';el.innerHTML=`<div class="verdict">${verdict}</div><div class="grid"><div class="mini"><b>ছাতা</b><span>${umbrella} (${bn(rain)}%)</span></div><div class="mini"><b>তাপমাত্রা</b><span>${bn(fmt(min))}–${bn(fmt(max))}°C</span></div><div class="mini"><b>বাতাস</b><span>AQI ${bn(fmt(aq))} · ${label}</span></div><div class="mini"><b>এখন</b><span>${bn(fmt(w.current.temperature_2m))}°C · ${condition(w.current.weather_code)}</span></div></div><p class="source">তথ্য: Open-Meteo forecast ও modelled air-quality data · ঢাকা · Asia/Dhaka · যাচাই: ${new Date().toLocaleString('bn-BD',{timeZone:'Asia/Dhaka'})}। Forecast পরিবর্তন হতে পারে।</p>`}catch(e){el.innerHTML='<div class="verdict">এই মুহূর্তে যাচাই করা তথ্য পাওয়া যাচ্ছে না।</div><p class="source">পুরোনো বা অনুমানভিত্তিক মান দেখানো হচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।</p>'}}
async function loadCities(){const el=$('#cities');if(!el)return;el.innerHTML=CITIES.slice(0,8).map(c=>`<article class="card"><h3>${c.name}</h3><p class="muted">তথ্য লোড হচ্ছে…</p></article>`).join('');const rows=await Promise.all(CITIES.slice(0,8).map(async c=>{try{const [w,a]=await Promise.all([weather(c.lat,c.lon),aqi(c.lat,c.lon)]);const [label,cls]=aqiLabel(a.current.us_aqi);return `<article class="card"><h3><a href="${cityUrl(c)}">${c.name}</a></h3><div class="temp">${bn(fmt(w.current.temperature_2m))}°C</div><p>${condition(w.current.weather_code)}<br>বৃষ্টির সম্ভাবনা ${bn(w.daily.precipitation_probability_max[0])}%</p><span class="badge ${cls}">AQI ${bn(fmt(a.current.us_aqi))} · ${label}</span></article>`}catch(e){return `<article class="card"><h3>${c.name}</h3><p>তথ্য এখন পাওয়া যাচ্ছে না।</p></article>`}}));el.innerHTML=rows.join('')}
async function loadTable(){const el=$('#dataTable');if(!el)return;const mode=el.dataset.mode;const rows=await Promise.all(CITIES.map(async c=>{try{if(mode==='aqi'){const a=await aqi(c.lat,c.lon);const [label,cls]=aqiLabel(a.current.us_aqi);return `<tr><td><a href="${cityUrl(c)}">${c.name}</a></td><td>${bn(fmt(a.current.us_aqi))}</td><td><span class="badge ${cls}">${label}</span></td><td>${bn(fmt(a.current.pm2_5))} µg/m³</td></tr>`}const w=await weather(c.lat,c.lon);return `<tr><td><a href="${cityUrl(c)}">${c.name}</a></td><td>${bn(w.daily.precipitation_probability_max[0])}%</td><td>${bn(w.daily.precipitation_probability_max[1])}%</td><td>${bn(fmt(w.daily.temperature_2m_min[0]))}–${bn(fmt(w.daily.temperature_2m_max[0]))}°C</td></tr>`}catch(e){return `<tr><td>${c.name}</td><td colspan="3">তথ্য পাওয়া যাচ্ছে না</td></tr>`}}));el.innerHTML=rows.join('')}
async function loadCity(){const el=$('#cityDetail');if(!el)return;const q=new URLSearchParams(location.search);const name=q.get('name')||'ঢাকা',lat=parseFloat(q.get('lat')||'23.8103'),lon=parseFloat(q.get('lon')||'90.4125');document.title=`${name} আবহাওয়া | SkyCastBD`;$('#cityName').textContent=`${name}: আজকের আবহাওয়া`;try{const [w,a]=await Promise.all([weather(lat,lon),aqi(lat,lon)]);const [label,cls]=aqiLabel(a.current.us_aqi);const hours=w.hourly.time.slice(0,24).map((t,i)=>({t,temp:w.hourly.temperature_2m[i],rain:w.hourly.precipitation_probability[i]})).filter((_,i)=>i%3===0);el.innerHTML=`<div class="cards"><article class="card"><h3>এখন</h3><div class="temp">${bn(fmt(w.current.temperature_2m))}°C</div><p>${condition(w.current.weather_code)}<br>অনুভূত ${bn(fmt(w.current.apparent_temperature))}°C</p></article><article class="card"><h3>আজ</h3><div class="temp">${bn(fmt(w.daily.temperature_2m_min[0]))}–${bn(fmt(w.daily.temperature_2m_max[0]))}°C</div><p>বৃষ্টির সম্ভাবনা ${bn(w.daily.precipitation_probability_max[0])}%</p></article><article class="card"><h3>বাতাস</h3><div class="temp">${bn(fmt(a.current.us_aqi))}</div><span class="badge ${cls}">AQI · ${label}</span><p>PM2.5 ${bn(fmt(a.current.pm2_5))} µg/m³</p></article><article class="card"><h3>বাতাসের গতি</h3><div class="temp">${bn(fmt(w.current.wind_speed_10m))}</div><p>কিমি/ঘণ্টা</p></article></div><h2 style="margin:34px 0 16px">আজকের সময়ভিত্তিক পূর্বাভাস</h2><div class="hourly">${hours.map(h=>`<div class="hour"><b>${bn(h.t.slice(11,16))}</b><div class="temp" style="font-size:28px">${bn(fmt(h.temp))}°C</div><span>বৃষ্টি ${bn(h.rain)}%</span></div>`).join('')}</div><h2 style="margin:34px 0 16px">৭ দিনের পূর্বাভাস</h2><table class="table"><thead><tr><th>তারিখ</th><th>অবস্থা</th><th>তাপমাত্রা</th><th>বৃষ্টি</th></tr></thead><tbody>${w.daily.time.map((d,i)=>`<tr><td>${bn(d)}</td><td>${condition(w.daily.weather_code[i])}</td><td>${bn(fmt(w.daily.temperature_2m_min[i]))}–${bn(fmt(w.daily.temperature_2m_max[i]))}°C</td><td>${bn(w.daily.precipitation_probability_max[i])}%</td></tr>`).join('')}</tbody></table><p class="source">তথ্য: Open-Meteo forecast ও modelled air-quality data · Asia/Dhaka · যাচাই: ${new Date().toLocaleString('bn-BD',{timeZone:'Asia/Dhaka'})}। Forecast পরিবর্তন হতে পারে। জরুরি আবহাওয়ায় সরকারি সতর্কতা অনুসরণ করুন।</p>`}catch(e){el.innerHTML='<div class="callout">এই মুহূর্তে যাচাই করা তথ্য পাওয়া যাচ্ছে না। পুরোনো মান দেখানো হচ্ছে না।</div>'}}
function setupSearch(){const input=$('#citySearch'),btn=$('#searchBtn'),out=$('#searchResults');if(!input)return;async function run(){const q=input.value.trim();if(!q)return;out.innerHTML='<p class="muted">খোঁজা হচ্ছে…</p>';try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=bn&format=json`);const j=await r.json();const items=(j.results||[]).filter(x=>x.country_code==='BD');out.innerHTML=items.length?items.map(x=>`<button class="result" data-name="${x.name}" data-lat="${x.latitude}" data-lon="${x.longitude}"><b>${x.name}</b> · ${x.admin1||'বাংলাদেশ'}</button>`).join(''):'<p>বাংলাদেশের এই শহরটি পাওয়া যায়নি। ইংরেজি নাম দিয়েও চেষ্টা করুন।</p>';out.querySelectorAll('.result').forEach(b=>b.onclick=()=>location.href=`/city.html?name=${encodeURIComponent(b.dataset.name)}&lat=${b.dataset.lat}&lon=${b.dataset.lon}`)}catch(e){out.innerHTML='<p>Search এখন কাজ করছে না।</p>'}}btn.onclick=run;input.addEventListener('keydown',e=>{if(e.key==='Enter')run()})}
loadDecision();loadCities();loadTable();loadCity();setupSearch();

// Day/night theme
(function(){const saved=localStorage.getItem('skycast-theme');const preferred=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=saved||preferred;const nav=document.querySelector('.nav');if(nav&&!document.querySelector('.theme-toggle')){const b=document.createElement('button');b.className='theme-toggle';b.type='button';const label=()=>b.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';label();b.setAttribute('aria-label','দিন ও রাতের মোড বদলান');b.onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('skycast-theme',document.documentElement.dataset.theme);label()};nav.appendChild(b)}})();

// Bangla / English language toggle
(function(){
 const dict={'হোম':'Home','ফোরকাস্ট':'Forecast','বৃষ্টি':'Rain','বাতাস':'Air Quality','ভ্রমণ':'Travel','ব্লগ':'Blog','স্টোর':'Store','ফেসবুক':'Facebook','ঘুরে দেখুন':'Explore','প্রতিষ্ঠান':'Company','আস্থা ও তথ্য':'Trust','আজকের ঢাকা':'Dhaka Today','বাতাসের মান':'Air Quality','আমাদের সম্পর্কে':'About','যোগাযোগ':'Contact','গোপনীয়তা':'Privacy','শর্তাবলি':'Terms','তথ্যের উৎস':'Data Sources','বের হওয়ার আগে আজকের আবহাওয়া সিদ্ধান্ত':'Today’s weather decision before you go out','আপনার শহর খুঁজুন':'Find your city','আজ বের হওয়ার আগে যা যা দেখবেন':'What to check before going out today','কেন SkyCastBD?':'Why SkyCastBD?','সাধারণ প্রশ্ন':'Frequently asked questions','আবহাওয়া বোঝার সহজ গাইড':'Simple weather guides','আরও দেখুন':'Explore more'};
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
   b.onclick=()=>{lang=lang==='en'?'bn':'en';localStorage.setItem('skycast-lang',lang);apply();};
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
 const map={'ঢাকা':'Dhaka','চট্টগ্রাম':'Chattogram','খুলনা':'Khulna','রাজশাহী':'Rajshahi','সিলেট':'Sylhet','বরিশাল':'Barishal','রংপুর':'Rangpur','ময়মনসিংহ':'Mymensingh','কক্সবাজার':'Cox’s Bazar','কুমিল্লা':'Cumilla','পরিষ্কার আকাশ':'Clear sky','আংশিক মেঘলা':'Partly cloudy','মেঘলা':'Cloudy','কুয়াশা':'Fog','বৃষ্টির ঝাপটা':'Rain showers','বজ্রসহ বৃষ্টি':'Thunderstorms','পরিবর্তনশীল আবহাওয়া':'Changeable weather','ভালো':'Good','মাঝারি':'Moderate','সংবেদনশীলদের জন্য অস্বাস্থ্যকর':'Unhealthy for sensitive groups','অস্বাস্থ্যকর':'Unhealthy','খুব অস্বাস্থ্যকর':'Very unhealthy','ছাতা সঙ্গে নিন':'Take an umbrella','ছোট ছাতা সঙ্গে রাখুন':'Carry a small umbrella','বৃষ্টির জন্য ছাতা দরকার হওয়ার সম্ভাবনা কম':'An umbrella is unlikely to be needed for rain','আজ ছাতা সঙ্গে নিয়ে বের হোন।':'Take an umbrella with you today.','আজ বৃষ্টির চেয়ে বাতাসের মানের দিকে বেশি নজর দিন।':'Pay more attention to air quality than rain today.','আজ সকালে হালকা গরম পোশাক সুবিধাজনক হবে।':'Light warm clothing will be comfortable this morning.','আজ বের হওয়ার আগে তাপমাত্রা ও বাতাসের অবস্থা দেখে নিন।':'Check temperature and air conditions before going out today.','ছাতা':'Umbrella','তাপমাত্রা':'Temperature','এখন':'Now','আজ':'Today','বাতাসের গতি':'Wind speed','তথ্য লোড হচ্ছে…':'Loading data…','তথ্য এখন পাওয়া যাচ্ছে না।':'Data is not available right now.','তথ্য পাওয়া যাচ্ছে না':'Data unavailable','খুঁজুন':'Search','বাংলা বা ইংরেজি নামে বাংলাদেশের শহর খুঁজুন।':'Search Bangladeshi cities by Bangla or English name.','বড় শহরগুলোর বর্তমান অবস্থা':'Current conditions in major cities','তথ্য কতটা নির্ভরযোগ্য?':'How reliable is the data?','জরুরি আবহাওয়ায় কী করব?':'What should I do in severe weather?','আমার শহর খুঁজে পাব কীভাবে?':'How do I find my city?','প্রতিদিন আপডেট পাব কীভাবে?':'How can I get daily updates?'};
 function tr(s){let out=s;Object.entries(map).sort((a,b)=>b[0].length-a[0].length).forEach(([k,v])=>{out=out.split(k).join(v)});out=out.replace(/বৃষ্টির সম্ভাবনা/g,'Rain probability').replace(/অনুভূত/g,'Feels like').replace(/কিমি\/ঘণ্টা/g,'km/h').replace(/তথ্য:/g,'Data:').replace(/যাচাই:/g,'Checked:').replace(/পরিবর্তন হতে পারে/g,'can change');return out}
 function apply(){if(document.documentElement.lang!=='en')return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{if(/[ঀ-৿]/.test(n.textContent))n.textContent=tr(n.textContent)});document.querySelectorAll('input[placeholder]').forEach(i=>i.placeholder='e.g. Dhaka, Sylhet, Cox’s Bazar')}
 document.addEventListener('click',e=>{if(e.target.closest('.lang-toggle'))setTimeout(apply,50)});
 new MutationObserver(()=>setTimeout(apply,30)).observe(document.body,{childList:true,subtree:true});
 apply();
})();
