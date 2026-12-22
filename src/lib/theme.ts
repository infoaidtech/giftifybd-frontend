// This static script runs in the head before styles/body can paint. Keep it
// independent of hydration and the deferred shopping controller.
export const themeBootstrap = `(()=>{
  const root=document.documentElement;
  let theme;
  try{theme=localStorage.getItem('giftify-theme')}catch{}
  if(theme!=='light'&&theme!=='dark')theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
  root.dataset.theme=theme;
  root.dataset.logo=theme==='dark'?'gold':'raspberry';
  root.style.colorScheme=theme;
})();`
