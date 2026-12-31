import type { ReactNode } from 'react';
import type { Tone } from './art/scenes';
import { Bar, Btn, Card, Num, Popup } from './kit';

export interface DetailRow { key: string; name: string; sub?: ReactNode; value: string; share?: number }
interface DetailProps {
  title: string; tone: Tone; value: string; unit?: string; progress?: number; note?: string;
  rows?: readonly DetailRow[]; rowsTitle?: string; empty?: string;
  action?: { label: string; onClick: () => void } | undefined; onClose: () => void; children?: ReactNode;
}
/** What a tile opens: its number in full, where it came from, and the one thing to do about it. */
export const Detail = ({ title, tone, value, unit, progress, note, rows = [], rowsTitle, empty, action, onClose, children }: DetailProps) => (
  <Popup title={title} label={title} onClose={onClose}>
    <Card tone={tone}>
      <span><Num size={46}>{value}</Num>{unit && <> {unit}</>}</span>
      {progress !== undefined && <Bar value={progress} style={{ marginTop: 10 }} />}
      {note && <p style={{ marginTop: 10 }}>{note}</p>}
    </Card>
    {children}
    {(rows.length > 0 || empty) && <Card title={rowsTitle}>
      {rows.map((r) => <div key={r.key} className="line"><span className="grow"><span className="name">{r.name}</span>{r.sub && <span className="sub">{r.sub}</span>}{r.share !== undefined && <Bar deep value={r.share} style={{ height: 8, marginTop: 6 }} />}</span><b className="nowrap">{r.value}</b></div>)}
      {!rows.length && <p className="muted">{empty}</p>}
    </Card>}
    {action && <Btn kind="main" big onClick={action.onClick}>{action.label}</Btn>}
  </Popup>
);
