// Pure helpers for the list of past chats (rename, pin, duplicate, delete with undo). No React and no storage here, so
// they can be tested directly; App.jsx calls loadChats/saveChats around them. A chat is
// {id, at, title, msgs, memo, memoN} plus the optional {name, pinned} the person set.

export const MAX_CHATS = 30;

// What the sidebar shows: the name the person typed, else the title taken from the first message.
export const chatLabel = (c) => String((c && (c.name || c.title)) || '').trim() || 'Untitled';

// Pinned chats first, then the newest. Stable inside each group.
export function sortChats(list) {
  const pinned = list.filter((c) => c.pinned);
  return pinned.concat(list.filter((c) => !c.pinned));
}

// A fresh save of the open chat keeps what the person set on it (name, pin) and only replaces the conversation.
export function withSaved(list, fresh) {
  const old = list.find((c) => c.id === fresh.id);
  const rest = list.filter((c) => c.id !== fresh.id);
  const next = old ? {...fresh, ...(old.name ? {name: old.name} : {}), ...(old.pinned ? {pinned: true} : {})} : fresh;
  return sortChats([next].concat(rest)).slice(0, MAX_CHATS);
}

// An empty or blank name goes back to the automatic title.
export function renameChat(list, id, name) {
  const n = String(name || '').trim().slice(0, 80);
  return list.map((c) => {
    if (c.id !== id) return c;
    const {name: _drop, ...rest} = c;
    return n ? {...rest, name: n} : rest;
  });
}

export function togglePin(list, id) {
  return sortChats(list.map((c) => {
    if (c.id !== id) return c;
    const {pinned, ...rest} = c;
    return pinned ? rest : {...rest, pinned: true};
  }));
}

// A copy right under the original, not pinned, with its own id.
export function duplicateChat(list, id, now = Date.now()) {
  const i = list.findIndex((c) => c.id === id);
  if (i < 0) return list;
  const {pinned: _p, ...src} = list[i];
  const copy = {...src, id: 'c' + now, at: now, name: chatLabel(list[i]) + ' (copy)', msgs: src.msgs.slice()};
  return sortChats(list.slice(0, i + 1).concat(copy, list.slice(i + 1))).slice(0, MAX_CHATS);
}

export function removeChat(list, id) {
  return list.filter((c) => c.id !== id);
}

// Undo of a delete: put the chat back where it was.
export function restoreChat(list, chat, index) {
  if (!chat || list.some((c) => c.id === chat.id)) return list;
  const at = Math.max(0, Math.min(Number.isInteger(index) ? index : 0, list.length));
  return sortChats(list.slice(0, at).concat(chat, list.slice(at))).slice(0, MAX_CHATS);
}

// The markdown of one answer, for "Copy as Markdown" and the toolbar copy button.
export const quoteText = (text) => String(text || '').trim().split('\n').map((l) => '> ' + l).join('\n') + '\n\n';
