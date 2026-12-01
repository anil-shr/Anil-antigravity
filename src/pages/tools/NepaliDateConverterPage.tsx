import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight } from 'lucide-react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';

// Official Bikram Sambat month lengths (2000 BS – 2090 BS)
// Reference epoch: 2000-01-01 BS = 1943-04-14 AD (Wednesday)
const BS_MONTHS_DATA: Record<number, number[]> = {
  2000: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2001: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2002: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2003: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2004: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2005: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2006: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2007: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2008: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2009: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2010: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2011: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2012: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2013: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2014: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2015: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2016: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2017: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2018: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2019: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2020: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2021: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2022: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2023: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2024: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2025: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2026: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2027: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2028: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2029: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
  2030: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2031: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2032: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2033: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2034: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2035: [30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2036: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2037: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2038: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2039: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2040: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2041: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2042: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2043: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2044: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2045: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2046: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2047: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2048: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2049: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2050: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2051: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2052: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2053: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2054: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2055: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2056: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
  2057: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2058: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2059: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2060: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2061: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2062: [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
  2063: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2064: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2065: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2066: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2067: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2068: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2069: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2070: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2071: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2072: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2073: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2074: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2085: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2086: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2087: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2088: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2089: [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
  2090: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

const BS_MONTH_NAMES = [
  'Baisakh',
  'Jestha',
  'Asar',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

const BS_MONTH_DEVANAGARI = [
  'वैशाख',
  'जेठ',
  'असार',
  'श्रावण',
  'भदौ',
  'असोज',
  'कार्तिक',
  'मंसिर',
  'पुष',
  'माघ',
  'फागुन',
  'चैत',
];

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
const toDevanagari = (val: string | number) =>
  String(val).replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)]);

const REF_AD_UTC = Date.UTC(1943, 3, 14); // 1943-04-14 == 2000-01-01 BS
const DAY_MS = 86400000;

function bsToAd(year: number, month: number, day: number): Date | null {
  if (!BS_MONTHS_DATA[year]) return null;
  let offsetDays = 0;
  for (let y = 2000; y < year; y++) {
    offsetDays += BS_MONTHS_DATA[y].reduce((a, b) => a + b, 0);
  }
  for (let m = 0; m < month - 1; m++) {
    offsetDays += BS_MONTHS_DATA[year][m];
  }
  offsetDays += day - 1;
  return new Date(REF_AD_UTC + offsetDays * DAY_MS);
}

function adToBs(adDate: Date): { year: number; month: number; day: number } | null {
  const targetUtc = Date.UTC(adDate.getFullYear(), adDate.getMonth(), adDate.getDate());
  let diff = Math.floor((targetUtc - REF_AD_UTC) / DAY_MS);
  if (diff < 0) return null;

  for (let y = 2000; y <= 2090; y++) {
    const months = BS_MONTHS_DATA[y];
    const yearDays = months.reduce((a, b) => a + b, 0);
    if (diff < yearDays) {
      for (let m = 0; m < 12; m++) {
        if (diff < months[m]) {
          return { year: y, month: m + 1, day: diff + 1 };
        }
        diff -= months[m];
      }
    }
    diff -= yearDays;
  }
  return null;
}

export const NepaliDateConverterPage: React.FC = () => {
  useDocumentMeta(
    'Nepali Date Converter (B.S. ↔ A.D.) — Anil Shrestha',
    'Accurate Bikram Sambat to Gregorian date converter and live Nepal Standard Time clock.'
  );

  const today = useMemo(() => new Date(), []);
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate()
  ).padStart(2, '0')}`;
  const initialBs = useMemo(() => adToBs(today) ?? { year: 2083, month: 8, day: 15 }, [today]);

  const [mode, setMode] = useState<'AD_TO_BS' | 'BS_TO_AD'>('AD_TO_BS');
  const [adInput, setAdInput] = useState<string>(todayIso);
  const [bsYear, setBsYear] = useState<number>(initialBs.year);
  const [bsMonth, setBsMonth] = useState<number>(initialBs.month);
  const [bsDay, setBsDay] = useState<number>(initialBs.day);
  const [nptNow, setNptNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNptNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const nptClock = useMemo(() => {
    const utcMs = nptNow.getTime() + nptNow.getTimezoneOffset() * 60000;
    const npt = new Date(utcMs + (5 * 60 + 45) * 60000);
    return npt.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }, [nptNow]);

  const maxBsDays = BS_MONTHS_DATA[bsYear]?.[bsMonth - 1] ?? 30;

  const convertedFromAd = useMemo(() => {
    const [y, m, d] = adInput.split('-').map(Number);
    if (!y || !m || !d) return null;
    const dt = new Date(y, m - 1, d);
    return { bs: adToBs(dt), weekday: dt.toLocaleDateString('en-US', { weekday: 'long' }) };
  }, [adInput]);

  const convertedFromBs = useMemo(() => {
    const clampedDay = Math.min(bsDay, maxBsDays);
    const dt = bsToAd(bsYear, bsMonth, clampedDay);
    if (!dt) return null;
    return {
      iso: dt.toISOString().slice(0, 10),
      formatted: dt.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      }),
    };
  }, [bsYear, bsMonth, bsDay, maxBsDays]);

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link to="/games-tools" className="inline-link mono">
              <ArrowLeft size={14} />
              <span>All Games &amp; Tools</span>
            </Link>
          </div>
          <div className="page-header-grid">
            <h1 className="page-h1">Nepali Date Converter</h1>
            <div>
              <span className="meta-cell-label">Live Nepal Standard Time (UTC+5:45)</span>
              <div className="section-h2" style={{ fontFamily: 'var(--font-mono)' }}>
                {nptClock} NPT
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <div className="tool-workspace">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
              <button
                type="button"
                className={`filter-tab${mode === 'AD_TO_BS' ? ' active' : ''}`}
                onClick={() => setMode('AD_TO_BS')}
              >
                Gregorian (A.D.) &rarr; Bikram Sambat (B.S.)
              </button>
              <button
                type="button"
                className={`filter-tab${mode === 'BS_TO_AD' ? ' active' : ''}`}
                onClick={() => setMode('BS_TO_AD')}
              >
                Bikram Sambat (B.S.) &rarr; Gregorian (A.D.)
              </button>
              <button
                type="button"
                className="filter-tab"
                onClick={() => setMode((m) => (m === 'AD_TO_BS' ? 'BS_TO_AD' : 'AD_TO_BS'))}
              >
                <ArrowLeftRight size={13} style={{ display: 'inline', marginRight: '0.35rem' }} />
                Swap Direction
              </button>
            </div>

            {mode === 'AD_TO_BS' ? (
              <div className="tool-grid-2">
                <div className="form-field">
                  <label htmlFor="ad-date-input" className="form-label">
                    Gregorian Date (1943–2034 A.D.)
                  </label>
                  <input
                    id="ad-date-input"
                    type="date"
                    className="editorial-input"
                    min="1943-04-14"
                    max="2034-04-13"
                    value={adInput}
                    onChange={(e) => setAdInput(e.target.value)}
                  />
                </div>

                <div
                  style={{
                    borderLeft: '2px solid var(--accent-primary)',
                    paddingLeft: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <span className="meta-cell-label">Bikram Sambat Output</span>
                  {convertedFromAd?.bs ? (
                    <>
                      <div className="project-h3">
                        {BS_MONTH_NAMES[convertedFromAd.bs.month - 1]} {convertedFromAd.bs.day},{' '}
                        {convertedFromAd.bs.year} B.S.
                      </div>
                      <div style={{ fontSize: '1.15rem', color: 'var(--text-secondary)' }}>
                        {BS_MONTH_DEVANAGARI[convertedFromAd.bs.month - 1]}{' '}
                        {toDevanagari(convertedFromAd.bs.day)},{' '}
                        {toDevanagari(convertedFromAd.bs.year)} वि.सं.
                      </div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {convertedFromAd.weekday} · ISO BS: {convertedFromAd.bs.year}-
                        {String(convertedFromAd.bs.month).padStart(2, '0')}-
                        {String(convertedFromAd.bs.day).padStart(2, '0')}
                      </div>
                    </>
                  ) : (
                    <div className="mono" style={{ color: 'var(--status-error)' }}>
                      Date outside supported 2000–2090 B.S. table.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="tool-grid-2">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                  <div className="form-field">
                    <label htmlFor="bs-year-select" className="form-label">
                      BS Year
                    </label>
                    <select
                      id="bs-year-select"
                      className="editorial-select"
                      value={bsYear}
                      onChange={(e) => setBsYear(Number(e.target.value))}
                    >
                      {Object.keys(BS_MONTHS_DATA).map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="bs-month-select" className="form-label">
                      BS Month
                    </label>
                    <select
                      id="bs-month-select"
                      className="editorial-select"
                      value={bsMonth}
                      onChange={(e) => setBsMonth(Number(e.target.value))}
                    >
                      {BS_MONTH_NAMES.map((name, i) => (
                        <option key={name} value={i + 1}>
                          {i + 1}. {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label htmlFor="bs-day-select" className="form-label">
                      BS Day
                    </label>
                    <select
                      id="bs-day-select"
                      className="editorial-select"
                      value={Math.min(bsDay, maxBsDays)}
                      onChange={(e) => setBsDay(Number(e.target.value))}
                    >
                      {Array.from({ length: maxBsDays }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  style={{
                    borderLeft: '2px solid var(--accent-primary)',
                    paddingLeft: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                  }}
                >
                  <span className="meta-cell-label">Gregorian Output</span>
                  {convertedFromBs ? (
                    <>
                      <div className="project-h3">{convertedFromBs.formatted}</div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        ISO A.D.: {convertedFromBs.iso}
                      </div>
                    </>
                  ) : (
                    <div className="mono" style={{ color: 'var(--status-error)' }}>
                      Unable to convert date.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
