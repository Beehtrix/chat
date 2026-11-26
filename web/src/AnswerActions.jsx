import {ContextMenu} from '@astryxdesign/core/ContextMenu';
import {HStack} from '@astryxdesign/core/Layout';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {useToast} from '@astryxdesign/core/Toast';
import {ClipboardDocumentIcon, ArrowPathIcon, ChatBubbleBottomCenterTextIcon} from '@heroicons/react/24/outline';

// Around one answer: a small toolbar that shows on hover or keyboard focus (always on a touch screen), and the same actions
// on right-click or long press. Copy gives the answer's text as Markdown, Quote puts it in the message box.
export function AnswerActions({text, onAgain, onQuote, children}) {
  const toast = useToast();
  const copy = (what, body) => {
    const done = () => toast({body: what, autoHideDuration: 2000, uniqueID: 'copied'});
    const bad = () => toast({body: 'Could not copy. Select the text and press Ctrl or ⌘ + C.', type: 'error'});
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(body).then(done, bad); else bad();
  };
  const plain = () => text.replace(/[*_`#>]/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const items = [
    {label: 'Copy', icon: ClipboardDocumentIcon, onClick: () => copy('Copied', plain())},
    {label: 'Copy as Markdown', icon: ClipboardDocumentIcon, onClick: () => copy('Copied as Markdown', text)},
    ...(onQuote ? [{label: 'Quote in message', icon: ChatBubbleBottomCenterTextIcon, onClick: () => onQuote(text)}] : []),
    ...(onAgain ? [{type: 'divider'}, {label: 'Try again', icon: ArrowPathIcon, onClick: () => onAgain(false)}] : []),
  ];
  const tool = (icon, label, fn) => <Button label={label} size="sm" variant="ghost" isIconOnly icon={<Icon icon={icon} size="sm" />} onClick={fn} />;
  return (
    <ContextMenu label="Actions for this answer" items={items}>
      <div className="ans-wrap">
        {children}
        <HStack gap={0} className="ans-tools">
          {tool(ClipboardDocumentIcon, 'Copy answer', () => copy('Copied', plain()))}
          {onQuote && tool(ChatBubbleBottomCenterTextIcon, 'Quote in message', () => onQuote(text))}
          {onAgain && tool(ArrowPathIcon, 'Try again', () => onAgain(false))}
        </HStack>
      </div>
    </ContextMenu>
  );
}
