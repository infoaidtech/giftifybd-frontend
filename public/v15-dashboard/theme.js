// Apply the stored preference before first paint, including when moving between locales.
(()=>{
 const page=document.documentElement, preference='giftify-theme', system=matchMedia('(prefers-color-scheme: dark)');
 function savedTheme(){
  try{return localStorage.getItem(preference)}catch{return null}
 }
 function apply(theme){
  const dark=theme==='dark',bn=page.lang==='bn';
  page.dataset.theme=theme;
  page.dataset.logo=dark?'gold':'raspberry';
  page.style.colorScheme=theme;
  document.querySelector('link[rel=icon]').href='/assets/'+page.dataset.logo+'-icon.svg';
  const toggle=document.getElementById('themeToggle');
  if(toggle){
   toggle.setAttribute('aria-pressed',String(dark));
   toggle.title=bn?(dark?'লাইট মোড চালু করুন':'ডার্ক মোড চালু করুন'):(dark?'Use light mode':'Use dark mode');
  }
  const banner=document.querySelector('.hero img');
  if(banner){
   const src=dark?'/assets/midnight.webp':'/assets/gifts.webp';
   if(banner.getAttribute('src')!==src)banner.src=src;
  }
 }
 function sync(){apply(savedTheme()||(system.matches?'dark':'light'))}
 sync();
 document.addEventListener('DOMContentLoaded',()=>{
  apply(page.dataset.theme);
  document.getElementById('themeToggle').addEventListener('click',()=>{
   const theme=page.dataset.theme==='dark'?'light':'dark';
   try{localStorage.setItem(preference,theme)}catch{}
   apply(theme);
  })
 });
 system.addEventListener('change',()=>{if(!savedTheme())sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 window.addEventListener('storage',e=>{if(e.key===preference)sync()});
})();
