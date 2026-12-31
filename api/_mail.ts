/** The words and the look of the weekly backup email, and of the one that says something failed. Tables and inline colours, because that is all a mail program is sure to draw. */
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const inside = (v: unknown): unknown[] => (isObj(v) ? Object.values(v) : []);

/** How much there is of each thing. Only counts: the numbers themselves stay in the file. */
export const countsOf = (data: unknown) => {
  const days = isObj(data) ? inside(data.days).filter(isObj) : [];
  const sum = (of: (d: Obj) => number) => days.reduce((n, d) => n + of(d), 0);
  const done = (session: unknown) => isObj(session) && inside(session.sets).some((sets) => list(sets).some((q) => isObj(q) && q.done === true));
  return {
    days: days.length,
    nights: sum((d) => (d.sleep ? 1 : 0)),
    meals: sum((d) => inside(d.meals).filter((m) => list(m).length > 0).length),
    lifts: sum((d) => inside(d.lifts).filter(done).length),
    cardio: sum((d) => list(d.cardio).length),
    weights: sum((d) => (typeof d.weightKg === 'number' ? 1 : 0)),
  };
};

/** The sun of the app icon, 96 px, sent along with the mail so that it shows without asking to load pictures. */
export const ICON = 'iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAAAwFBMVEX/8Gr/4mn/4mj/4Gn/3Wj/12j/1Gj+1Gj902j80Wj70mj70Wj30Wj3zmj/yGv+xWv8wGvswWjkumjgrGn9pHzYsmfeqmnJqWb7oX30nHzkknnpgp3ifZ2yj2XLg3bQfI/Md5CGdGSGbmOrYolyWWVIM2Y4K2E5KmIyJ2AyJmAxJmAxJWAwJWAvJGAuJGAuI2AtI2AsImAsIWArIWAqIGApIGApIF8pH2AnH2AmH14mHl8jHV4hGmAeFmAbFF8bE1/36zZEAAADKklEQVR42u2YbW+bMBCA0/JSSJdtocmyrfMkiElZm+CzCYVhu/3//2ok6jQ1IQbjdNoknk+ID/fo7uwzZpS9MaNBMAgGwSAYBINAW0D3vImAQZqSrCirqiwykqbAzimghGyFlDJLVjVJVj/yLSH0TAKa5lJCjBGaB9PJZBrMEcIxSJmn9AwCSCu5xigYW5ZlO3vs+nEcILyWVQqGAlqHj8PAthzX933vhfrRdSw7CONaQU0EpJAxmliO53tX7iuu6leONUGxLEhvASUyCevwvuc24vm1IkykMgmFADKJg9PhfysCLDPoIyBVEdrK8C8KOywqoi/YiNXi0msJv1d4l4uV2OgKUhHPrWu3E9fWPBapnqCOH9i+2xHfDk4amgVQrTTi7w2rCroLaAFzSyP+zrCAnHYWgEQXWvFrwwWS0FWQysgau5qM7Uim3QTA43eOpyvwnEnMoZtALGzf1aZug+gkSCW2PdftY8ANRWrIYDvvJ/Ds+bZDBqRvAjsDlqRVwMpeHXjpQsnaBCCw0zOB3UrCR30eHbUYWX5fgW+hozYfCFiRBCYZBEnOlAKjCjXW6ECQPoX9K7SrUXhYo9FZdvGfhbpQZ0DL1dSsRNNVSRWCes4ZhN8X6XDijc7Z46Yuj44GnW8kOJoWh4LInlwbMDk6dl4LNs/hyL4wwB6Fzxt1k8PIiFDd5IyK5ycjngVtmaYbQ0DrfjBcxJsFjPaGdRBQ2Oa92QJtE9BSbO7XD71Y36eipGpBPa/RJwPQ4bQ+OnA4ct8b4CKuPnCK5OajETdJQdVHJnIMEvjgoJZDf9+Dm96092C3itbJj54k69ZVtN8HRd9tUHTYB2+/k//asAOtf3+U6Aqo4Nm2MxkXVE9AOf6uBeZU61cCj2eaNN5hTwqIjGZftJhFkuhkIPDssxYzLECrB1X0VYuooprLVDzcafAg9PdBXmqQg/5XBTOcEf/OdxHAyVwYgLmAcV6dhHNmLKjwUgGuDAXA8a0SzMFQsLz9puB2aSzAaoFpBiwnS5VgSXJm1mT2yO/iUwMivuOPzHiZQln9PEFVgvkyVc4Mdo6dPNzR/nvBL4WHuBJfomepAAAAAElFTkSuQmCC';
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";

const dateOf = (locale: string, day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** The header with the sun and the date, and the white paper under it. */
const framed = (locale: string, day: string, inside: string) => `<!DOCTYPE html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px 12px;background-color:#F1EDFF;font-family:${SANS};color:#2B2160;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:460px;margin:0 auto;border-collapse:separate;">
<tr><td style="background-color:#2B2160;border-radius:22px 22px 0 0;padding:18px 22px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
<td width="40"><img src="cid:horizon-icon" alt="" width="40" height="40" style="display:block;width:40px;height:40px;"></td>
<td style="padding-left:8px;font-family:${SERIF};font-size:23px;font-weight:700;color:#FFFFFF;">horizon</td>
<td align="right" style="font-size:13px;color:#D9D2F7;">${dateOf(locale, day)}</td>
</tr></table></td></tr>
<tr><td style="background-color:#FFFFFF;border-radius:0 0 22px 22px;padding:22px 18px 20px;">
${inside}
</td></tr></table></body></html>`;

export type Failed = 'read' | 'copy' | 'mail';
/** Tells that the daily work went wrong. The subject keeps clear of the words the mailbox filter files the weekly email by, so this one stays in the inbox. */
export const alarmOf = (failed: readonly Failed[], day: string, pt: boolean) => {
  const locale = pt ? 'pt-BR' : 'en-US';
  const say = pt ? {
    title: 'O horizon precisa de atenção',
    read: 'Hoje o servidor não conseguiu ler seus dados na nuvem, então não houve cópia. Se continuar amanhã, veja no painel do Supabase se o projeto está pausado.',
    copy: 'A cópia diária de hoje não foi feita. O servidor tenta de novo amanhã.',
    mail: 'O e-mail semanal com o arquivo não saiu. O servidor tenta de novo no próximo domingo.',
    calm: 'O que está no app não mudou. Para ter um arquivo agora: horizon, Ajustes, Exportar.',
  } : {
    title: 'horizon needs a look',
    read: 'Today the server could not read your data in the cloud, so there was no copy. If it goes on tomorrow, see in the Supabase dashboard whether the project is paused.',
    copy: 'The daily copy was not made today. The server tries again tomorrow.',
    mail: 'The weekly email with the file did not go out. The server tries again next Sunday.',
    calm: 'What is in the app did not change. To have a file now: horizon, Settings, Export.',
  };
  const lines = failed.map((f) => say[f]);
  const line = (x: string) => `<p style="margin:10px 4px 0;font-size:15px;line-height:22px;color:#4F4680;">${x}</p>`;
  return {
    subject: `${say.title}, ${dateOf(locale, day)}`,
    html: framed(locale, day, `<div style="padding:0 4px;font-family:${SERIF};font-size:21px;line-height:27px;font-weight:700;color:#2B2160;">${say.title}</div>\n${[...lines, say.calm].map(line).join('\n')}`),
    text: [say.title, '', ...lines, say.calm].join('\n'),
  };
};

export const mailOf = (data: unknown, day: string, pt: boolean) => {
  const n = countsOf(data);
  const locale = pt ? 'pt-BR' : 'en-US';
  const say = pt
    ? { title: 'Seu backup está em anexo', what: 'O arquivo tem todos os seus dias e ajustes. Fotos e vídeos não vão nele.', back: 'Para voltar a ele: horizon, Ajustes, Restaurar.' }
    : { title: 'Your backup is attached', what: 'The file holds all your days and settings. Photos and videos are not in it.', back: 'To go back to it: horizon, Settings, Restore.' };
  // The colours of the five pages, so each number looks like the place it comes from.
  const word = (value: number, en: [one: string, more: string], br: [one: string, more: string]) => (pt ? br : en)[value === 1 ? 0 : 1];
  const tiles: [value: number, label: string, back: string, ink: string][] = [
    [n.days, word(n.days, ['day', 'days'], ['dia', 'dias']), '#E9E3FF', '#2B2160'], [n.nights, word(n.nights, ['night', 'nights'], ['noite', 'noites']), '#D9D2F7', '#2B2160'],
    [n.meals, word(n.meals, ['meal', 'meals'], ['refeição', 'refeições']), '#CFEBCB', '#123F2D'], [n.lifts, word(n.lifts, ['workout', 'workouts'], ['treino', 'treinos']), '#FFD79A', '#2A2A66'],
    [n.cardio, 'cardio', '#FFC9C2', '#5A1533'], [n.weights, word(n.weights, ['weigh-in', 'weigh-ins'], ['pesagem', 'pesagens']), '#C2DFF6', '#0F3A5F'],
  ];
  const tile = ([value, label, back, ink]: typeof tiles[number]) => `<td width="33.33%" style="padding:4px;"><div style="background-color:${back};border-radius:16px;padding:12px 6px 13px;text-align:center;color:${ink};"><div style="font-family:${SERIF};font-size:28px;line-height:32px;font-weight:700;color:${ink};">${value.toLocaleString(locale)}</div><div style="font-size:13px;line-height:18px;color:${ink};">${label}</div></div></td>`;
  const html = framed(locale, day, `<div style="padding:0 4px;font-family:${SERIF};font-size:21px;line-height:27px;font-weight:700;color:#2B2160;">${say.title}</div>
<p style="margin:6px 4px 14px;font-size:15px;line-height:22px;color:#4F4680;">${say.what}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="table-layout:fixed;"><tr>${tiles.slice(0, 3).map(tile).join('')}</tr><tr>${tiles.slice(3).map(tile).join('')}</tr></table>
<p style="margin:16px 4px 0;font-size:14px;line-height:21px;color:#4F4680;">${say.back}</p>`);
  return { html, text: `${say.title}\n\n${say.what}\n${say.back}` };
};
