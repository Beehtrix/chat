import {useEffect, useRef, useState} from 'react';
import {ContextMenu} from '@astryxdesign/core/ContextMenu';
import {SideNavItem} from '@astryxdesign/core/SideNav';
import {HStack} from '@astryxdesign/core/Layout';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ChatBubbleLeftIcon, PencilIcon, TrashIcon, DocumentDuplicateIcon, LinkIcon} from '@heroicons/react/24/outline';
import {MapPinIcon} from '@heroicons/react/24/solid';
import {chatLabel} from './chat-store.js';

// One past chat in the sidebar. Click opens it. Hover (or focus) shows pin, rename and delete. Right-click, the context-menu
// key or a long press on a phone shows the full menu. Rename happens in place: Enter saves, Esc and clicking away cancel.
export function ChatRow({chat, selected, onOpen, onRename, onPin, onDuplicate, onDelete, onCopyLink, onNewTab}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const box = useRef(null);
  const label = chatLabel(chat);
  const start = () => { setDraft(label === 'Untitled' ? '' : label); setEditing(true); };
  useEffect(() => { if (editing && box.current) { const el = box.current.querySelector('input'); if (el) { el.focus(); el.select(); } } }, [editing]);
  const save = () => { setEditing(false); if (draft.trim() !== (chat.name || chat.title || '').trim()) onRename(chat, draft); };

  if (editing) {
    return (
      <div ref={box} style={{padding: '2px 8px'}}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setEditing(false); } }}>
        <TextInput label="Chat name" isLabelHidden size="sm" value={draft} onChange={setDraft} onBlur={() => setEditing(false)} placeholder="Name this chat" />
      </div>
    );
  }

  const items = [
    {label: 'Open', onClick: () => onOpen(chat)},
    {label: 'Open in new tab', icon: LinkIcon, onClick: () => onNewTab(chat)},
    {type: 'divider'},
    {label: 'Rename', icon: PencilIcon, onClick: start},
    {label: chat.pinned ? 'Unpin' : 'Pin to top', icon: MapPinIcon, onClick: () => onPin(chat)},
    {label: 'Duplicate', icon: DocumentDuplicateIcon, onClick: () => onDuplicate(chat)},
    {label: 'Copy link', icon: LinkIcon, onClick: () => onCopyLink(chat)},
    {type: 'divider'},
    {label: 'Delete', icon: TrashIcon, variant: 'destructive', onClick: () => onDelete(chat)},
  ];
  const small = (icon, text, fn) => <Button label={text} variant="ghost" size="sm" isIconOnly icon={<Icon icon={icon} size="sm" />} onClick={(e) => { e && e.stopPropagation && e.stopPropagation(); fn(); }} />;

  return (
    <ContextMenu label={'Actions for chat: ' + label} items={items}>
      <SideNavItem label={label} icon={chat.pinned ? MapPinIcon : ChatBubbleLeftIcon} isSelected={selected} onClick={() => onOpen(chat)}
        onKeyDown={(e) => {
          if (e.key === 'F2') { e.preventDefault(); start(); }
          else if (e.key === 'Delete' || e.key === 'Backspace') { if (e.target === e.currentTarget) { e.preventDefault(); onDelete(chat); } }
        }}
        actions={<HStack gap={0}>
          {small(MapPinIcon, (chat.pinned ? 'Unpin chat: ' : 'Pin chat: ') + label, () => onPin(chat))}
          {small(PencilIcon, 'Rename chat: ' + label, start)}
          {small(TrashIcon, 'Delete chat: ' + label, () => onDelete(chat))}
        </HStack>} />
    </ContextMenu>
  );
}
