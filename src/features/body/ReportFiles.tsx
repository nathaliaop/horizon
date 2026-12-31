import { num, say, t } from '@/i18n';
import { logAssessment } from '@/domain/actions';
import { dateSeen } from '@/domain/dates';
import { asAssessment, readFiles, type ReadReport } from '@/ports/reports';
import { run, useHorizon } from '@/state/store';
import { ReadFiles, type Step } from './ReadFiles';

/** Fills the assessment from a PDF or screenshots. */
export const ReportFiles = ({ start, weight, onStep, onOne, onSaved }: { start: File[]; weight: number | null; onStep: (step: Step) => void; onOne: (r: ReadReport) => void; onSaved: () => void }) => {
  const { today } = useHorizon();
  const kgOf = (r: ReadReport) => r.weightKg ?? weight;
  return <ReadFiles start={start} read={(files) => readFiles(files, today)} onStep={onStep}
    nothing={t('No assessment found in these files. You can type the numbers below.')}
    onOne={(r) => { onOne(r); return r.weightKg && r.date ? t('Filled in from your file. Check the numbers, then save.') : t('Filled in, but the file did not show everything. Check the date and the weight.'); }}
    title={(n) => t('{n} assessments', { n })} whole={(r) => kgOf(r) !== null}
    line={(r) => ({ name: r.date ? dateSeen(r.date, today) : t('No date, goes in today'), sub: [say(r.method), kgOf(r) === null ? t('no weight, upload it alone') : `${num(kgOf(r)!, 1)} kg`, t('{n}% fat', { n: num(r.fatPct, 1) })].join(' · ') })}
    onAll={(list) => { for (const r of list) run(logAssessment(asAssessment(r, kgOf(r)!), r.date ?? today)); onSaved(); }} />;
};
