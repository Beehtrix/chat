import {useState, useEffect} from 'react';
import {Dialog} from '@astryxdesign/core/Dialog';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {TextInput} from '@astryxdesign/core/TextInput';
import {BOOT} from './api.js';
import {EMPTY, validateStore, attachStore, detachStore} from './shop-store.js';

const LABELS = [
  ['slug', 'Project slug', 'hearth-demo'],
  ['storeId', 'Store id', 'st_123'],
  ['priceChannelId', 'Price channel id', 'pc_123'],
  ['country', 'Country (2 letters)', 'DE'],
  ['currency', 'Currency (3 letters)', 'EUR'],
];

// Attach or detach a PUBLIC Thor store on one of your shops. No token is asked for; protected stores are not supported.
export function ShopStoreDialog({open, shop, onClose}) {
  const signedIn = !!BOOT.login && !BOOT.anon;
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  useEffect(() => { if (!open) { setErrors({}); setErr(''); setDone(''); setBusy(false); } }, [open]);
  const set = (k) => (v) => setF((x) => ({...x, [k]: v}));
  const run = async (job, ok) => { setBusy(true); setErr(''); setDone(''); const r = await job(); setBusy(false); if (r.ok) setDone(ok); else setErr(r.error); };
  const attach = () => {
    const v = validateStore(f);
    setErrors(v.errors);
    if (v.store) run(() => attachStore(shop, v.store), 'Connected. Your shop now reads its products and prices from this store. Open the shop link to see it.');
  };
  const detach = () => run(() => detachStore(shop), 'Disconnected. Your shop shows the preview again.');
  return (
    <Dialog isOpen={open} onOpenChange={(o) => !o && onClose()} width={520} purpose="form">
      <div style={{display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 'min(82dvh, 680px)', overflowY: 'auto'}}>
        <Heading level={3}>Connect a public Thor store</Heading>
        <Text type="supporting" color="secondary">Only public Thor stores (no token needed) work. Protected stores are not supported: they show the preview instead. Never paste a token here. Prices always come from Thor, and checkout is Thor's own page.</Text>
        {!signedIn ? (
          <VStack gap={2}>
            <Text>Connecting a store needs GitHub sign-in, so only you can change your shop.</Text>
            <HStack gap={2}><Button label="Sign in with GitHub" variant="primary" href="/auth/start" /></HStack>
          </VStack>
        ) : (
          <VStack gap={3}>
            {LABELS.map(([k, label, ph]) => (
              <VStack key={k} gap={1}>
                <TextInput label={label} value={f[k]} onChange={set(k)} placeholder={ph} autoComplete="off" autoCapitalize="off" hasAutoCorrect={false} isDisabled={busy} />
                {errors[k] && <Text type="supporting" color="error" role="alert">{errors[k]}</Text>}
              </VStack>
            ))}
            {err && <Text color="error" role="alert">{err}</Text>}
            {done && <Text color="success" role="status">{done}</Text>}
            <HStack gap={2} wrap="wrap">
              <Button label="Connect store" variant="primary" isDisabled={busy} onClick={attach} />
              <Button label="Disconnect store" variant="secondary" isDisabled={busy} onClick={detach} />
              <Button label="Close" variant="ghost" onClick={onClose} />
            </HStack>
          </VStack>
        )}
      </div>
    </Dialog>
  );
}
