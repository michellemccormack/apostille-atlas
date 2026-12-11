// Data for /which-apostille-office/ and its embed. Built from the state guides' finder data, the HCCH U.S. competent authority list and the HCCH status table copies already on this site.
import { STATES as FS, DOS } from '../data/finder.js';
import AUTH from '../data/us-apostille-authorities.json';
import { sorted, usRelation } from './hague.js';
const STATES = Object.fromEntries(Object.entries(FS).map(([k, v]) => [k, { office: v.office, src: v.src, page: v.page, general: v.general, docs: v.docs, nonHague: v.nonHague }]));
export const D = {
  DOS,
  STATES,
  AUTH: Object.fromEntries(AUTH.map((a) => [a.jurisdiction, { competent_authority: a.competent_authority }])),
  COUNTRIES: sorted.map((c) => { const r = usRelation(c); return { slug: c.slug, name: c.name, ok: r.ok, text: r.text }; }),
};
