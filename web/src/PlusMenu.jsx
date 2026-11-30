// The parts of the + menu that are not rows: what is left today (header), three things to ask (header), and the fixed icon row
// (footer: Dictate, Computers, AI model). The Astryx DropdownMenu keeps header and footer outside the scrolling rows, so the
// footer stays put on a phone, where the menu is a bottom sheet.
import {useEffect, useState} from 'react';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {
  PhotoIcon, SpeakerWaveIcon, SparklesIcon, ComputerDesktopIcon, MicrophoneIcon, KeyIcon, GlobeAltIcon, MagnifyingGlassIcon, MapPinIcon,
} from '@heroicons/react/24/outline';

// The counters /settings/data returns, in the order a person cares about. Same numbers the gates enforce.
export const USAGE_TILES = [
  {key: 'tasks', label: 'Free tasks', unit: 'tasks', icon: SparklesIcon},
  {key: 'pictures', label: 'Pictures', unit: 'pictures', icon: PhotoIcon},
  {key: 'talk', label: 'Voice chats', unit: 'chats', icon: SpeakerWaveIcon},
  {key: 'computer', label: 'Computer tasks', unit: 'tasks', icon: ComputerDesktopIcon},
];

export const leftOf = (u) => Math.max(0, (u?.limit || 0) - (u?.used || 0));

// Reads /settings/data each time the menu opens, so the numbers are today's. null until it answers, [] when it cannot.
export function useUsage(open) {
  const [usage, setUsage] = useState(null);
  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    fetch('/settings/data', {cache: 'no-store', headers: {accept: 'application/json'}})
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('usage ' + r.status))))
      .then((d) => { if (live) setUsage(Array.isArray(d.usage) ? d.usage : []); })
      .catch(() => { if (live) setUsage([]); });
    return () => { live = false; };
  }, [open]);
  return usage;
}

function Tile({tile, u}) {
  const left = leftOf(u);
  const out = left === 0;
  return (
    <VStack gap={1} role="group" aria-label={tile.label + ': ' + left + ' of ' + u.limit + ' left today'}
      style={{flex: '1 1 calc(50% - 8px)', minWidth: 130, padding: 'var(--space-2, 8px)', opacity: out ? 0.75 : 1}}>
      <HStack gap={1} align="center"><Icon icon={tile.icon} size="sm" /><Text weight="semibold">{tile.label}</Text></HStack>
      <Text type="supporting" color={out ? undefined : 'secondary'}>{out ? 'Used up today, resets at midnight UTC' : left + ' of ' + u.limit + ' ' + tile.unit + ' left'}</Text>
      <ProgressBar label={tile.label} isLabelHidden value={left} max={u.limit} variant={out ? "error" : undefined} />
    </VStack>
  );
}

export function PlusHeader({usage, named, onAsk}) {
  const rows = usage && usage.length ? USAGE_TILES.map((t) => [t, usage.find((u) => u.key === t.key)]).filter(([, u]) => u && u.limit > 0) : [];
  return (
    <VStack gap={2} style={{padding: 'var(--space-2, 8px)'}}>
      <HStack justify="space-between" align="baseline" wrap="wrap" gap={1}>
        <Text type="supporting" weight="semibold" color="secondary">LEFT TODAY</Text>
        <Text type="supporting" color="secondary">{named ? 'Free plan · resets at midnight UTC' : 'Guest · sign in for more'}</Text>
      </HStack>
      {rows.length
        ? <HStack gap={1} wrap="wrap">{rows.map(([t, u]) => <Tile key={t.key} tile={t} u={u} />)}</HStack>
        : <Text type="supporting" color="secondary">{usage === null ? 'Checking what is left…' : 'Usage is not available right now.'}</Text>}
      <Text type="supporting" weight="semibold" color="secondary">ASK IT TO</Text>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
        <Button label="Website" variant="secondary" size="sm" icon={<Icon icon={GlobeAltIcon} size="sm" />} onClick={() => onAsk('Make me a website about ')} />
        <Button label="Search" variant="secondary" size="sm" icon={<Icon icon={MagnifyingGlassIcon} size="sm" />} onClick={() => onAsk('Search the web for ')} />
        <Button label="Maps" variant="secondary" size="sm" icon={<Icon icon={MapPinIcon} size="sm" />} onClick={() => onAsk('Directions from here to ')} />
      </div>
    </VStack>
  );
}

// Three equal icon buttons with a short label under each (as on a phone dock), so they fit a 320px bottom sheet.
function Tool({label, icon, onClick}) {
  return (
    <VStack gap={0} align="center" style={{flex: '1 1 0', minWidth: 0}}>
      <Button label={label} isIconOnly variant="ghost" size="md" icon={<Icon icon={icon} size="md" />} onClick={onClick} />
      <Text type="supporting" color="secondary">{label}</Text>
    </VStack>
  );
}

export function PlusFooter({onDictate, onComputers, onModel}) {
  return (
    <HStack gap={1} role="group" aria-label="Quick tools" style={{padding: 'var(--space-1, 4px) var(--space-2, 8px)'}}>
      <Tool label="Dictate" icon={MicrophoneIcon} onClick={onDictate} />
      <Tool label="Computers" icon={ComputerDesktopIcon} onClick={onComputers} />
      <Tool label="AI model" icon={KeyIcon} onClick={onModel} />
    </HStack>
  );
}
