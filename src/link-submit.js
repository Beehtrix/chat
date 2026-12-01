// A link can open the chat with the question already sent: /?q=...&submit=1.
// Without this check any link in an email or on another site could make a visitor's session send a prompt (and use their
// connectors) with no click; ChatGPT's ?q= was closed for that reason. So `submit=1` only counts when the visit is trusted:
//   - Sec-Fetch-Site is same-origin or same-site (a Flisk page such as search.flisk.si or maps.flisk.si sent the visitor here), or
//   - the Flisk browser's own Ask row sent X-Flisk-Browser: 1 (a header another site's link cannot add to a navigation).
// Everything else keeps the old behaviour: the question is put in the box and the visitor presses Enter.
export const trustedSubmit = (headers, searchParams) => {
  if (searchParams.get('submit') !== '1' || !(searchParams.get('q') || '').trim()) return false;
  const site = String(headers.get('sec-fetch-site') || '').toLowerCase();
  return site === 'same-origin' || site === 'same-site' || headers.get('x-flisk-browser') === '1';
};
