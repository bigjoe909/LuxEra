let shouldShowSplash = false;

try {
  if (!sessionStorage.getItem("luxera-splash-seen")) {
    sessionStorage.setItem("luxera-splash-seen", "1");
    document.documentElement.classList.add("show-splash");
    shouldShowSplash = true;
  }
} catch (error) {
  console.error("Could not initialize the LuxEra intro animation.", error);
}

if (shouldShowSplash) {
  function finishSplash(event) {
    if (!(event.target instanceof Element) ||
        !event.target.classList.contains("splash-screen") ||
        event.animationName !== "splash-exit") {
      return;
    }

    document.documentElement.classList.remove("show-splash");
    document.removeEventListener("animationend", finishSplash, true);
  }

  document.addEventListener("animationend", finishSplash, true);
}
