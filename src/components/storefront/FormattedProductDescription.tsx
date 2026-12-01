'use client';

import React from 'react';
import { Check, Package, Sliders, FileText } from 'lucide-react';
import { useApp } from '@/lib/context/app-context';

interface FormattedProductDescriptionProps {
  text: string;
}

type SectionKind = 'intro' | 'features' | 'specs' | 'package' | 'general';

interface ParsedSection {
  title: string;
  kind: SectionKind;
  body: string;
}

const SECTION_PATTERNS: { label: RegExp; kind: SectionKind }[] = [
  {
    label: /(?:কার্যকারিতা\s*ও\s*ব্যবহার|ব্যবহার\s*ও\s*কার্যকারিতা|ব্যবহারবিধি|ব্যবহারের\s*নিয়ম|ব্যবহারের\s*নিয়ম|কেন\s*কিনবেন|কেন\s*এটি\s*কিনবেন|কেন\s*এটি\s*ব্যবহার\s*করবেন|কেন\s*আমাদের\s*থেকে\s*কিনবেন|পণ্যের\s*বিবরণ|বিস্তারিত\s*বিবরণ|প্রোডাক্ট\s*ডিটেইলস|ওভারভিউ|বিস্তারিত|How\s+to\s+Use|Usage\s*(?:&|and)?\s*Benefits|Why\s+(?:Buy|Choose)(?:\s+This)?|Product\s+Details|Product\s+Overview|Overview|Description)\s*[:ঃ]/gi,
    kind: 'general',
  },
  {
    label: /(?:প্রধান\s*বৈশিষ্ট্যসমূহ|মূল\s*বৈশিষ্ট্যসমূহ|বিশেষ\s*বৈশিষ্ট্যসমূহ|প্রধান\s*বৈশিষ্ট্য|মূল\s*বৈশিষ্ট্য|বিশেষ\s*বৈশিষ্ট্য|বৈশিষ্ট্যসমূহ|বৈশিষ্ট্য|সুবিধাসমূহ|সুবিধা|Key\s+Features|Main\s+Features|Top\s+Features|Special\s+Features|Features|Highlights|Benefits)\s*[:ঃ]/gi,
    kind: 'features',
  },
  {
    label: /(?:প্রোডাক্ট\s*স্পেসিফিকেশন|টেকনিক্যাল\s*স্পেসিফিকেশন|স্পেসিফিকেশনসমূহ|স্পেসিফিকেশন|কারিগরি\s*তথ্য|বিবরণী|Product\s+Specifications|Technical\s+Specifications|Specifications|Specs)\s*[:ঃ]/gi,
    kind: 'specs',
  },
  {
    label: /(?:প্যাকেজে\s*যা\s*থাকছে|বক্সে\s*যা\s*থাকছে|প্যাকেজের\s*ভেতর\s*যা\s*থাকছে|বক্সের\s*ভেতর\s*যা\s*থাকছে|প্যাকেজ\s*কন্টেন্ট|প্যাকেজের\s*তথ্য|What['’]?s\s+in\s+the\s+Box|In\s+the\s+Box|Package\s+Includes|Package\s+Contents|Package\s+Content|Box\s+Contents)\s*[:ঃ]/gi,
    kind: 'package',
  },
  {
    label: /(?:গ্যারান্টি\s*ও\s*ওয়ারেন্টি|গ্যারান্টি\s*ও\s*ওয়ারেন্টি|ওয়ারেন্টি\s*তথ্য|ওয়ারেন্টি\s*তথ্য|ডেলিভারি\s*ও\s*পেমেন্ট|ডেলিভারি\s*তথ্য|অর্ডার\s*প্রক্রিয়া|অর্ডার\s*নিয়ম|সতর্কতা\s*ও\s*নির্দেশনা|সতর্কতা|Warranty\s+Information|Delivery\s*(?:&|and)?\s*Warranty|Warranty|Note)\s*[:ঃ]/gi,
    kind: 'general',
  },
];

// Inline & multiline specification keys (Bengali + English)
const SPEC_KEYS = [
  'ব্র্যান্ড',
  'মডেল',
  'পাওয়ার',
  'পাওয়ার',
  'ভোল্টেজ',
  'উপাদান',
  'ম্যাটেরিয়াল',
  'ম্যাটেরিয়াল',
  'কন্ট্রোল',
  'সাইজ',
  'আকার',
  'ওজন',
  'কালার',
  'রঙ',
  'রং',
  'ব্যাটারি',
  'ব্যাটারি ব্যাকআপ',
  'ক্যাপাসিটি',
  'ধারণক্ষমতা',
  'চার্জিং',
  'চার্জিং টাইম',
  'গ্যারান্টি',
  'ওয়ারেন্টি',
  'ওয়ারেন্টি',
  'কানেক্টিভিটি',
  'ব্লুটুথ',
  'ডিসপ্লে',
  'রেজোলিউশন',
  'সেন্সর',
  'ফ্রিকোয়েন্সি',
  'ফ্রিকোয়েন্সি',
  'ইনপুট',
  'আউটপুট',
  'পোর্ট',
  'অরিজিন',
  'Brand',
  'Model',
  'Power',
  'Voltage',
  'Material',
  'Control',
  'Size',
  'Dimensions',
  'Weight',
  'Color',
  'Battery',
  'Capacity',
  'Charging',
  'Warranty',
  'Connectivity',
  'Bluetooth',
  'Display',
  'Resolution',
  'Input',
  'Output',
  'Ports',
  'Origin',
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanRawInput(raw: string): string {
  // Clean markdown bold markers (**text**) & normalize line endings while keeping real content intact
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,4}\s+/gm, '')
    .trim();
}

function parseSections(raw: string): ParsedSection[] {
  const normalized = cleanRawInput(raw);
  if (!normalized) return [];

  interface MatchPos {
    index: number;
    endIndex: number;
    title: string;
    kind: SectionKind;
  }

  const matches: MatchPos[] = [];

  for (const pat of SECTION_PATTERNS) {
    const regex = new RegExp(pat.label.source, pat.label.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(normalized)) !== null) {
      const cleanTitle = m[0].replace(/[:ঃ]\s*$/, '').trim();
      matches.push({
        index: m.index,
        endIndex: m.index + m[0].length,
        title: cleanTitle,
        kind: pat.kind,
      });
    }
  }

  if (matches.length === 0) {
    return [{ title: '', kind: 'intro', body: normalized }];
  }

  matches.sort((a, b) => a.index - b.index || b.endIndex - a.endIndex);
  const filtered: MatchPos[] = [];
  for (const m of matches) {
    const prev = filtered[filtered.length - 1];
    if (!prev || m.index >= prev.endIndex) {
      filtered.push(m);
    }
  }

  const sections: ParsedSection[] = [];

  if (filtered[0].index > 0) {
    const introBody = normalized.slice(0, filtered[0].index).trim();
    if (introBody) {
      sections.push({ title: '', kind: 'intro', body: introBody });
    }
  }

  for (let i = 0; i < filtered.length; i++) {
    const cur = filtered[i];
    const nextStart = i + 1 < filtered.length ? filtered[i + 1].index : normalized.length;
    const body = normalized.slice(cur.endIndex, nextStart).trim();
    if (body) {
      sections.push({
        title: cur.title,
        kind: cur.kind,
        body,
      });
    }
  }

  return sections;
}

function parseFeatureItems(body: string): string[] {
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length > 1) {
    return lines
      .map((line) => line.replace(/^[-•*✓✔✅👉➤▶▪▸\d০-৯]+[\.)\s]*/u, '').trim())
      .filter(Boolean);
  }

  const sentences = body
    .split(/(?<=।)|(?<=\.)\s+/)
    .map((s) => s.replace(/^[-•*✓✔✅👉➤]+\s*/u, '').trim())
    .filter((s) => s.length > 3);

  return sentences.length > 1 ? sentences : [body];
}

function parseSpecPairs(body: string): { key: string; value: string }[] {
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length > 1) {
    const linePairs: { key: string; value: string }[] = [];
    for (const line of lines) {
      const cleaned = line.replace(/^[-•*✓✔✅👉➤]+\s*/u, '').trim();
      const colonIdx = cleaned.search(/[:ঃ]/);
      if (colonIdx > 0 && colonIdx < 40) {
        const k = cleaned.slice(0, colonIdx).trim();
        const v = cleaned.slice(colonIdx + 1).trim();
        if (k && v) {
          linePairs.push({ key: k, value: v });
        }
      }
    }
    if (linePairs.length >= 2) return linePairs;
  }

  const keyRegex = new RegExp(
    `(${SPEC_KEYS.map(escapeRegex).join('|')})\\s*[:ঃ]\\s*`,
    'gi'
  );

  const keyHits: { key: string; start: number; valStart: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = keyRegex.exec(body)) !== null) {
    keyHits.push({
      key: m[1].trim(),
      start: m.index,
      valStart: m.index + m[0].length,
    });
  }

  if (keyHits.length === 0) return [];

  const pairs: { key: string; value: string }[] = [];
  for (let i = 0; i < keyHits.length; i++) {
    const cur = keyHits[i];
    const end = i + 1 < keyHits.length ? keyHits[i + 1].start : body.length;
    const val = body
      .slice(cur.valStart, end)
      .replace(/[,;।]+$/, '')
      .trim();
    if (val) {
      pairs.push({ key: cur.key, value: val });
    }
  }

  return pairs;
}

function parsePackageItems(body: string): string[] {
  const lines = body
    .split('\n')
    .map((l) => l.replace(/^[-•*✓✔✅👉➤]+\s*/u, '').trim())
    .filter(Boolean);

  if (lines.length > 1) return lines;

  const parts = body
    .replace(/[।.]+$/, '')
    .split(/\s*(?:,|এবং|ও\s+(?=\d|[১-৯])|\band\b)\s*/i)
    .map((p) => p.trim())
    .filter((p) => p.length > 2);

  return parts.length > 1 ? parts : [body];
}

function splitWallOfTextIntoParagraphs(text: string): string[] {
  const explicitLines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (explicitLines.length > 1) return explicitLines;

  // If a single uninterrupted block has 4+ sentences, chunk into clean 2-sentence paragraphs
  const sentences = text
    .split(/(?<=।)\s+|(?<=\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length < 4) return [text];

  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    chunks.push(sentences.slice(i, i + 2).join(' '));
  }
  return chunks;
}

function renderParagraphsOrBullets(body: string) {
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const hasExplicitBullets = lines.some((l) => /^[-•*✓✔✅👉➤]/u.test(l));

  if (hasExplicitBullets) {
    return (
      <ul className="space-y-2">
        {lines.map((line, idx) => {
          const isBullet = /^[-•*✓✔✅👉➤]/u.test(line);
          const clean = line.replace(/^[-•*✓✔✅👉➤]+\s*/u, '').trim();
          if (isBullet) {
            return (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed"
              >
                <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-1">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
                <span>{clean}</span>
              </li>
            );
          }
          return (
            <p key={idx} className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
              {clean}
            </p>
          );
        })}
      </ul>
    );
  }

  const paragraphs = splitWallOfTextIntoParagraphs(body);

  return (
    <div className="space-y-3">
      {paragraphs.map((para, idx) => (
        <p key={idx} className="text-sm text-neutral-700 dark:text-neutral-300 leading-7">
          {para}
        </p>
      ))}
    </div>
  );
}

export function FormattedProductDescription({ text }: FormattedProductDescriptionProps) {
  const { language } = useApp();
  const sections = parseSections(text || '');

  if (sections.length === 0) {
    return (
      <p className="text-sm text-neutral-400 italic">
        {language === 'bn'
          ? 'এই পণ্যটির বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।'
          : 'No detailed description available for this product yet.'}
      </p>
    );
  }

  return (
    <div className="space-y-5 font-bengali">
      {sections.map((section, idx) => {
        if (section.kind === 'intro') {
          // Even without headings, if the pasted text is purely key:value specs (3+ pairs), render a spec table!
          const autoSpecs = sections.length === 1 ? parseSpecPairs(section.body) : [];
          if (autoSpecs.length >= 3 && section.body.length < autoSpecs.reduce((a, b) => a + b.key.length + b.value.length + 12, 0)) {
            return (
              <div
                key={idx}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-950 shadow-xs"
              >
                <table className="w-full text-xs sm:text-sm">
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                    {autoSpecs.map((pair, pIdx) => (
                      <tr
                        key={pIdx}
                        className={
                          pIdx % 2 === 0
                            ? 'bg-neutral-50/70 dark:bg-neutral-900/40'
                            : 'bg-transparent'
                        }
                      >
                        <td className="py-2.5 px-4 font-bold text-neutral-600 dark:text-neutral-400 w-1/3 sm:w-2/5">
                          {pair.key}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-foreground">
                          {pair.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          return (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/70 dark:bg-neutral-900/40"
            >
              {renderParagraphsOrBullets(section.body)}
            </div>
          );
        }

        if (section.kind === 'features') {
          const items = parseFeatureItems(section.body);
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-neutral-950/60 space-y-3 shadow-xs"
            >
              <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800/80">
                <span className="w-6 h-6 rounded-lg bg-black text-white dark:bg-white dark:text-black flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>{section.title}</span>
              </h3>
              <ul className="space-y-2.5 pt-0.5">
                {items.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed"
                  >
                    <span className="w-4 h-4 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-1">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        if (section.kind === 'specs') {
          const pairs = parseSpecPairs(section.body);
          if (pairs.length > 0) {
            return (
              <div key={idx} className="space-y-3">
                <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center shrink-0">
                    <Sliders className="w-3.5 h-3.5 text-foreground" />
                  </span>
                  <span>{section.title}</span>
                </h3>
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-950 shadow-xs">
                  <table className="w-full text-xs sm:text-sm">
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/80">
                      {pairs.map((pair, pIdx) => (
                        <tr
                          key={pIdx}
                          className={
                            pIdx % 2 === 0
                              ? 'bg-neutral-50/70 dark:bg-neutral-900/40'
                              : 'bg-transparent'
                          }
                        >
                          <td className="py-2.5 px-4 font-bold text-neutral-600 dark:text-neutral-400 w-1/3 sm:w-2/5">
                            {pair.key}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-foreground">
                            {pair.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }
        }

        if (section.kind === 'package') {
          const items = parsePackageItems(section.body);
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/60 space-y-3"
            >
              <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
                <Package className="w-4 h-4 text-foreground shrink-0" />
                <span>{section.title}</span>
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200/80 dark:border-neutral-800 text-xs sm:text-sm font-medium text-foreground"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        return (
          <div
            key={idx}
            className="p-4 sm:p-5 rounded-2xl border border-neutral-200/80 dark:border-neutral-800/80 bg-white dark:bg-neutral-950/60 space-y-2.5"
          >
            <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2 pb-2 border-b border-neutral-100 dark:border-neutral-800/80">
              <FileText className="w-4 h-4 text-neutral-500 shrink-0" />
              <span>{section.title}</span>
            </h3>
            {renderParagraphsOrBullets(section.body)}
          </div>
        );
      })}
    </div>
  );
}
