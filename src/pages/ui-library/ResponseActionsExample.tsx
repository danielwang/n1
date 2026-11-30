import { useRef, useState } from 'react';
import claude from '../../assets/onechat/thread/claude.svg';
import { Dialog } from '../../components/ui/dialog';
import { ResponseActions } from '../../components/ui/response-actions';

const responses = [
  'Give each group member a different part of the research question. Ask everyone to bring two independent sources and note the main claim, evidence, and limitations.',
  'Make a shared table with columns for each claim, its source, and any conflicting evidence. Assign someone to check every open question before Friday.',
  'Use the meeting to compare findings and decide which claims are ready to include. Assign each draft section an author and a reviewer.',
];

export function ResponseActionsExample() {
  const [version, setVersion] = useState(0);
  const [info, setInfo] = useState<{ title: string; message: string } | null>(null);
  const chatStart = useRef<HTMLParagraphElement>(null);
  const response = responses[version];

  const goToChatTop = () => {
    chatStart.current?.focus({ preventScroll: true });
    chatStart.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  return <div className="ul-subsection">
    <h3>Response actions</h3>
    <div className="ul-response-actions-example">
      <p ref={chatStart} tabIndex={-1} aria-live="polite">{response}</p>
      <ResponseActions response={response} version={version} versionCount={responses.length} onVersionChange={setVersion}
        onBackToTop={goToChatTop} onInfo={setInfo} model={{ name: 'Claude', icon: <img src={claude} alt="" /> }} />
      {info && <Dialog title={info.title} onClose={() => setInfo(null)}><p>{info.message}</p></Dialog>}
    </div>
  </div>;
}
