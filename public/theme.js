// Keep the existing theme query option without allowing executable inline scripts.
(() => {
  const theme = new URL(window.location.href).searchParams.get("theme");
  if (theme) document.documentElement.classList.add(theme);
})();
