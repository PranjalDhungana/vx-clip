function clean(input) {
  const text = input.trim();
  if (!/^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x|twitter|vxtwitter)\.com(?:[/?#]|$)/i.test(text)
      || /[\s\\\x00-\x1f]/.test(text)) return null;
  const url = new URL(/^https?:/i.test(text) ? text : "https://" + text);
  url.protocol = "https:";
  url.hostname = "vxtwitter.com";
  if (/\/status(?:es)?\/\d+(?:\/|$)/i.test(url.pathname)) {
    url.search = "";
    url.hash = "";
  } else {
    for (const key of [...url.searchParams.keys()]) {
      if (/^(?:utm_.*|s|t|ref|ref_src|ref_url|src|cxt|twclid|fbclid|gclid|mx)$/i.test(key))
        url.searchParams.delete(key);
    }
  }
  return url.href === input ? null : url.href;
}
