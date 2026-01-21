// ==== ASETUKSET ====
const REPLACEMENT_WORD = "Persenaama";
const REPLACEMENT_IMAGE = browser.runtime.getURL("replacement.jpg");
// ===================


// 1. TEKSTIN KORVAUS
function replaceText(node) {
  if (node.nodeType === Node.TEXT_NODE) {
	node.nodeValue = node.nodeValue.replace(
	/\b(trumpi?|trump)(?!et)([a-zåäö]*)/gi,
	(match, stem, ending) => REPLACEMENT_WORD + ending
	);
  } else if (
    node.nodeType === Node.ELEMENT_NODE &&
    !["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.tagName)
  ) {
    node.childNodes.forEach(replaceText);
  }
}

if (document.body) {
  replaceText(document.body);
}


// 2. KUVAN KORVAUS
function replaceImages() {
  const images = document.querySelectorAll("img");

  images.forEach(img => {
    if (img.dataset.trumpReplaced) return;
    if (!/trump/i.test(img.alt || "")) return;

    img.dataset.trumpReplaced = "true";

    // Kääritään img suhteelliseen konteineriin
    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.display = "inline-block";
    wrapper.style.width = img.width ? img.width + "px" : "100%";

    const overlay = document.createElement("div");
    overlay.style.position = "absolute";
    overlay.style.inset = "0";
    overlay.style.backgroundImage = `url("${REPLACEMENT_IMAGE}")`;
    overlay.style.backgroundSize = "cover";
    overlay.style.backgroundPosition = "center";
    overlay.style.zIndex = "2";

    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);
    wrapper.appendChild(overlay);

    // Piilotetaan alkuperäinen kuva visuaalisesti
    img.style.visibility = "hidden";
  });
}

replaceImages();


// 3. Dynaaminen sisältö
const observer = new MutationObserver(mutations => {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      replaceText(node);
      if (node.nodeType === Node.ELEMENT_NODE) {
        replaceImages();
      }
    });
  });
});

if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}