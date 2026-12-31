import { dateSeen, type DateKey } from '@/domain/dates';
import type { ShownReading } from '@/domain/body';
import { num, say, t } from '@/i18n';
import { SpotArt, type Spot } from '@/ui/art/moves';
import { Card, Popup } from '@/ui/kit';
import { Change } from './Change';

/** What each number of a report is, in plain words, and where on the body it is taken when there is a place. */
const ABOUT = {
  Tricep: { what: 'The back of the upper arm, halfway between shoulder and elbow.', spot: { view: 'back', x: 111, y: 88, turn: 0 } },
  Subscapular: { what: 'Just under the tip of the shoulder blade, pinched on a slant.', spot: { view: 'back', x: 86, y: 92, turn: -45 } },
  Chest: { what: 'Between the armpit and the breast, pinched on a slant.', spot: { view: 'front', x: 46, y: 72, turn: 45 } },
  Midaxillary: { what: 'The side of the ribs, straight down from the armpit.', spot: { view: 'front', x: 45, y: 98, turn: 0 } },
  Suprailiac: { what: 'Just above the hip bone, towards the front.', spot: { view: 'front', x: 50, y: 126, turn: -45 } },
  Abdominal: { what: 'Two centimetres to the side of the navel.', spot: { view: 'front', x: 62, y: 118, turn: 0 } },
  Thigh: { what: 'The front of the thigh, halfway between hip and knee.', spot: { view: 'front', x: 56, y: 172, turn: 0 } },
  Waist: { what: 'Around the narrowest part of the belly, with the breath out.', spot: { view: 'front', x: 70, y: 110, band: 56 } },
  Hip: { what: 'Around the widest part of the bottom.', spot: { view: 'front', x: 70, y: 144, band: 62 } },
  Arm: { what: 'Around the middle of the upper arm.', spot: { view: 'front', x: 30, y: 86, band: 24 } },
  'Body water': { what: 'How much of your weight is water. It changes with what you drank, so compare mornings with mornings.' },
  'Visceral fat': { what: 'A score for the fat around the organs, deep in the belly, not the kind you can pinch. Lower is better.' },
  'Bone mass': { what: 'An estimate of the weight of your bones. It hardly moves from month to month.' },
  'Body protein': { what: 'How much of your weight is protein, most of it in your muscles.' },
  'Resting burn': { what: 'What your body burns in a day lying still, before any movement.' },
  'Metabolic age': { what: 'The age whose average resting burn is like yours. Each scale works it out its own way.' },
} as const satisfies Record<ShownReading['name'], { what: string; spot?: Spot }>;

export const ReadingPopup = ({ reading: r, date, today, onClose }: { reading: ShownReading; date: DateKey; today: DateKey; onClose: () => void }) => {
  const about = ABOUT[r.name];
  const spot = 'spot' in about ? about.spot : null;
  const name = say(r.name, 'reading');
  return (
    <Popup title={name} label={name} onClose={onClose}>
      <Card>
        <div className="row" style={{ gap: 16 }}>
          {spot && <SpotArt spot={spot} />}
          <div className="stack grow">
            <p>{t(about.what)}</p>
            {spot && !('band' in spot) && <p className="sm muted">{t('The skin there is pinched and the fold is measured. Seven folds together give your body fat.')}</p>}
            <span><b style={{ fontSize: 22 }}>{num(r.value, r.digits)}{r.unit}</b> <span className="sm muted">{dateSeen(date, today)}</span>{r.before !== undefined && <><br /><Change now={r.value} before={r.before} unit={r.unit} digits={r.digits}>{t('since the one before')}</Change></>}</span>
          </div>
        </div>
      </Card>
    </Popup>
  );
};
