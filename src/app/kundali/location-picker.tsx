'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Map as MapIcon, MapPin, Navigation, Search, X } from 'lucide-react';
import type { Language } from '../language-provider';
import { kt, type KundaliLabel } from '../../lib/kundali-i18n';
import {
  buildMatchParts,
  fallbackCoordsFromCities,
  formatLocationLabel,
  isPartialPinCode,
  isValidPinCode,
  searchOfflineCities,
  type KundaliLocation,
} from '../../lib/kundali-locations';

const LocationMap = dynamic(() => import('./location-map'), {
  ssr: false,
  loading: () => (
    <div className="grid h-64 w-full place-items-center rounded-xl border border-[#dfcaa8] bg-[#fff8eb] text-sm text-[#805b2b] sm:h-72">
      <span className="inline-flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> Loading map…</span>
    </div>
  ),
});

type SearchResponse = {
  mode: 'empty' | 'partial-pin' | 'too-short' | 'pincode' | 'place';
  query: string;
  results: KundaliLocation[];
  degraded?: boolean;
};

const inputClass =
  'min-h-11 w-full rounded-xl border border-[#dfcaa8] bg-white px-3 py-2 text-[#3e2e1c] outline-none focus:border-[#bd751b] focus:ring-2 focus:ring-[#efd59f]';

function HighlightedText({ text, query }: { text: string; query: string }) {
  const parts = buildMatchParts(text, query);
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? (
          <mark key={idx} className="rounded bg-[#ffe4ab] px-0.5 font-semibold text-[#4b2d12]">
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        ),
      )}
    </>
  );
}

function sourceLabel(source: KundaliLocation['source'], language: Language): string {
  if (source === 'indiapost') return language === 'kn' ? 'ಭಾರತೀಯ ಅಂಚೆ' : 'India Post';
  if (source === 'osm') return language === 'kn' ? 'ನಕ್ಷೆ' : 'Map';
  return language === 'kn' ? 'ಆಫ್‌ಲೈನ್' : 'Offline';
}

type Props = {
  language: Language;
  query: string;
  selected: KundaliLocation | null;
  manual: boolean;
  onQueryChange: (value: string) => void;
  onSelect: (location: KundaliLocation | null) => void;
  onClear: () => void;
  onManualCoords?: (lat: number, lng: number) => void;
  manualLat?: string;
  manualLng?: string;
};

export default function LocationPicker({
  language,
  query,
  selected,
  manual,
  onQueryChange,
  onSelect,
  onClear,
  onManualCoords,
  manualLat,
  manualLng,
}: Props) {
  const t = (k: KundaliLabel) => kt(k, language);
  const [results, setResults] = useState<KundaliLocation[]>([]);
  const [mode, setMode] = useState<SearchResponse['mode']>('empty');
  const [loading, setLoading] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [resolving, setResolving] = useState(false);
  const [resolveNote, setResolveNote] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [reversing, setReversing] = useState(false);
  const clientCacheRef = useRef(new Map<string, SearchResponse>());
  const abortRef = useRef<AbortController | null>(null);
  const reverseAbortRef = useRef<AbortController | null>(null);
  const selectSeqRef = useRef(0);

  useEffect(() => {
    if (manual) return;
    const trimmed = query.trim();

    if (!trimmed) {
      abortRef.current?.abort();
      setResults([]);
      setMode('empty');
      setLoading(false);
      setDegraded(false);
      return;
    }

    if (selected) {
      abortRef.current?.abort();
      setLoading(false);
      return;
    }

    if (isPartialPinCode(trimmed)) {
      abortRef.current?.abort();
      setResults([]);
      setMode('partial-pin');
      setLoading(false);
      setDegraded(false);
      return;
    }

    if (trimmed.length < 2) {
      abortRef.current?.abort();
      setResults([]);
      setMode('too-short');
      setLoading(false);
      setDegraded(false);
      return;
    }

    const cacheKey = trimmed.toLowerCase();
    const cached = clientCacheRef.current.get(cacheKey);
    if (cached) {
      setResults(cached.results);
      setMode(cached.mode);
      setDegraded(Boolean(cached.degraded));
      setLoading(false);
      return;
    }

    // Immediately show offline place matches while online India Post + geocoder fetch completes
    const isPin = isValidPinCode(trimmed);
    if (!isPin) {
      const quickOffline = searchOfflineCities(trimmed, 8);
      if (quickOffline.length > 0) {
        setResults(quickOffline);
        setMode('place');
      }
    }

    setLoading(true);
    setDegraded(false);

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(`/api/locations/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as SearchResponse;
        clientCacheRef.current.set(cacheKey, data);
        setResults(data.results || []);
        setMode(data.mode);
        setDegraded(Boolean(data.degraded));
        setHighlight(-1);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        const offline = isPin ? [] : searchOfflineCities(trimmed, 12);
        setResults(offline);
        setMode(isPin ? 'pincode' : 'place');
        setDegraded(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, isPin ? 120 : 280);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, selected, manual]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      reverseAbortRef.current?.abort();
    };
  }, []);

  const choose = useCallback(
    async (loc: KundaliLocation) => {
      const seq = ++selectSeqRef.current;
      setShowOptions(false);
      setHighlight(-1);
      setResolveNote('');
      onQueryChange(formatLocationLabel(loc));
      onSelect(loc);

      const hasCoords = Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude);
      if (hasCoords && !loc.approximate) {
        setResolving(false);
        return;
      }

      // Refine exact coordinates for India Post results or approximate PIN centroids
      setResolving(true);
      try {
        const params = new URLSearchParams({
          name: loc.name,
          district: loc.district,
          state: loc.state,
          ...(loc.locality ? { locality: loc.locality } : {}),
          ...(loc.pinCode ? { pincode: loc.pinCode } : {}),
        });
        const response = await fetch(`/api/locations/resolve?${params.toString()}`);
        if (!response.ok) throw new Error('unresolved');
        const data = (await response.json()) as {
          latitude: number;
          longitude: number;
          timezone?: string;
          approximate?: boolean;
        };
        if (seq !== selectSeqRef.current) return;
        if (Number.isFinite(data.latitude) && Number.isFinite(data.longitude)) {
          onSelect({
            ...loc,
            latitude: data.latitude,
            longitude: data.longitude,
            timezone: data.timezone || loc.timezone || 'Asia/Kolkata',
            approximate: Boolean(data.approximate),
          });
        }
      } catch {
        if (seq !== selectSeqRef.current) return;
        if (!hasCoords) {
          const fallback = fallbackCoordsFromCities(loc);
          if (fallback) {
            onSelect({ ...loc, ...fallback, approximate: true });
            setResolveNote(t('approx'));
          } else {
            setResolveNote(t('coordsUnavailable'));
          }
        }
      } finally {
        if (seq === selectSeqRef.current) setResolving(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onQueryChange, onSelect, language],
  );

  const handleMapPick = useCallback(
    async (lat: number, lng: number) => {
      const roundedLat = Number(lat.toFixed(6));
      const roundedLng = Number(lng.toFixed(6));

      if (manual && onManualCoords) {
        onManualCoords(roundedLat, roundedLng);
      }

      reverseAbortRef.current?.abort();
      const controller = new AbortController();
      reverseAbortRef.current = controller;
      setReversing(true);
      setResolveNote('');

      // Immediately reflect coordinates while reverse-geocoding the human-readable address
      const tempLoc: KundaliLocation = {
        id: `map:${roundedLat}:${roundedLng}`,
        name: `${roundedLat.toFixed(4)}, ${roundedLng.toFixed(4)}`,
        district: selected?.district || '',
        state: selected?.state || '',
        latitude: roundedLat,
        longitude: roundedLng,
        timezone: selected?.timezone || 'Asia/Kolkata',
        source: 'osm',
        approximate: false,
      };
      onSelect(tempLoc);

      try {
        const response = await fetch(
          `/api/locations/reverse?lat=${encodeURIComponent(String(roundedLat))}&lng=${encodeURIComponent(String(roundedLng))}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as { location: KundaliLocation; degraded?: boolean };
        if (controller.signal.aborted) return;
        const resolved = data.location;
        onSelect(resolved);
        onQueryChange(formatLocationLabel(resolved));
        if (data.degraded) setResolveNote(t('mapOfflineNote'));
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        onQueryChange(`${roundedLat.toFixed(4)}, ${roundedLng.toFixed(4)}`);
        setResolveNote(t('mapOfflineNote'));
      } finally {
        if (!controller.signal.aborted) setReversing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [manual, onManualCoords, onQueryChange, onSelect, selected?.district, selected?.state, selected?.timezone, language],
  );

  const mapLat = manual
    ? (manualLat?.trim() ? Number(manualLat) : null)
    : (Number.isFinite(selected?.latitude) ? (selected?.latitude as number) : null);
  const mapLng = manual
    ? (manualLng?.trim() ? Number(manualLng) : null)
    : (Number.isFinite(selected?.longitude) ? (selected?.longitude as number) : null);

  const pinCountLabel =
    mode === 'pincode' && results.length > 0
      ? language === 'kn'
        ? `${query.trim()} ಪಿನ್ ಕೋಡ್‌ಗೆ ${results.length} ಅಂಚೆ ಕಚೇರಿಗಳು`
        : `${results.length} postal location${results.length === 1 ? '' : 's'} found for ${query.trim()}`
      : '';

  const showDropdown =
    !manual &&
    showOptions &&
    !selected &&
    query.trim().length > 0 &&
    (loading || mode === 'partial-pin' || results.length > 0 || (query.trim().length >= 2 && !loading));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm font-semibold" htmlFor="kundali-place">
          {t('place')} <span className="text-[#b45309]">*</span>
        </label>
        <button
          type="button"
          data-testid="toggle-map-picker"
          onClick={() => setMapOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
            mapOpen
              ? 'border-[#b77320] bg-[#fff0d3] text-[#6d3e0c]'
              : 'border-[#dfcaa8] bg-white text-[#7a5020] hover:border-[#c98b34] hover:bg-[#fff8ea]'
          }`}
        >
          <MapIcon size={14} aria-hidden="true" />
          {mapOpen ? t('hideMap') : t('pickOnMap')}
        </button>
      </div>

      {!manual && (
        <div className="relative">
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3.5 text-[#997348]"
          />
          <input
            id="kundali-place"
            data-testid="kundali-location-input"
            className={`${inputClass} pl-9 ${loading ? 'pr-20' : 'pr-12'} text-base sm:text-sm`}
            value={query}
            placeholder={t('search')}
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? 'kundali-options' : undefined}
            aria-activedescendant={highlight >= 0 ? `kundali-option-${highlight}` : undefined}
            onFocus={() => setShowOptions(true)}
            onBlur={() => window.setTimeout(() => setShowOptions(false), 180)}
            onChange={(e) => {
              onQueryChange(e.target.value);
              onSelect(null);
              setResolveNote('');
              setHighlight(-1);
              setShowOptions(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setShowOptions(false);
                setHighlight(-1);
              }
              if (e.key === 'ArrowDown' && results.length) {
                e.preventDefault();
                setShowOptions(true);
                setHighlight((i) => Math.min(i + 1, results.length - 1));
              }
              if (e.key === 'ArrowUp' && results.length) {
                e.preventDefault();
                setHighlight((i) => Math.max(0, i - 1));
              }
              if (e.key === 'Enter' && showOptions && highlight >= 0 && results[highlight]) {
                e.preventDefault();
                void choose(results[highlight]);
              }
            }}
          />
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {loading && (
              <Loader2
                size={16}
                aria-label={t('searching')}
                className="animate-spin text-[#b8660e]"
              />
            )}
            {(query || selected) && (
              <button
                type="button"
                data-testid="kundali-location-clear"
                aria-label={t('clearLocation')}
                title={t('clearLocation')}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onClear();
                  setResults([]);
                  setMode('empty');
                  setResolveNote('');
                  setHighlight(-1);
                }}
                className="grid h-9 w-9 place-items-center rounded-lg text-[#8a6a44] transition hover:bg-[#fff1d8] hover:text-[#a65b10]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          {showDropdown && (
            <div
              id="kundali-options"
              role="listbox"
              data-testid="kundali-location-dropdown"
              className="absolute z-30 mt-1.5 max-h-80 w-full overflow-auto rounded-xl border border-[#e4c99b] bg-white shadow-xl"
            >
              {mode === 'partial-pin' && (
                <p className="px-3.5 py-3 text-xs font-medium text-[#7b582c]">
                  {t('partialPinHint')}
                </p>
              )}

              {mode === 'pincode' && loading && results.length === 0 && (
                <p className="flex items-center gap-2 px-3.5 py-3 text-xs font-medium text-[#7b582c]">
                  <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  {language === 'kn'
                    ? `${query.trim()} ಪಿನ್ ಕೋಡ್ ಹುಡುಕಲಾಗುತ್ತಿದೆ…`
                    : `Looking up PIN code ${query.trim()}…`}
                </p>
              )}

              {pinCountLabel && (
                <div className="sticky top-0 z-10 border-b border-[#f0dfc2] bg-[#fff8ea] px-3.5 py-2 text-[11px] font-bold text-[#825015]">
                  {pinCountLabel}
                </div>
              )}

              {degraded && results.length > 0 && (
                <div className="border-b border-[#f2e2c8] bg-[#fffaf0] px-3.5 py-1.5 text-[11px] text-[#805b2b]">
                  {t('offlineFallback')}
                </div>
              )}

              {results.map((loc, i) => {
                const metaParts = [loc.locality, loc.district, loc.state].filter(
                  (part, idx, arr) =>
                    part &&
                    part.toLowerCase() !== loc.name.toLowerCase() &&
                    arr.findIndex((p) => p?.toLowerCase() === part.toLowerCase()) === idx,
                );
                return (
                  <button
                    key={loc.id}
                    id={`kundali-option-${i}`}
                    type="button"
                    role="option"
                    aria-selected={highlight === i}
                    data-testid="kundali-location-option"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => void choose(loc)}
                    className={`flex w-full items-start gap-2.5 border-b border-[#f5ecdc] px-3.5 py-2.5 text-left transition last:border-b-0 hover:bg-[#fff3dc] ${
                      highlight === i ? 'bg-[#fff3dc]' : 'bg-white'
                    }`}
                  >
                    <MapPin size={16} className="mt-0.5 shrink-0 text-[#b46012]" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#3e2e1c]">
                          <HighlightedText text={loc.name} query={query} />
                        </span>
                        {loc.branchType && (
                          <span className="rounded bg-[#f7ecda] px-1.5 py-0.5 text-[10px] font-semibold text-[#7b582c]">
                            {loc.branchType.replace(' Post Office', '')}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#705a42]">
                        {metaParts.length > 0 ? (
                          <HighlightedText text={metaParts.join(', ')} query={query} />
                        ) : (
                          t('india')
                        )}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {loc.pinCode && (
                        <span className="rounded-md border border-[#ebd1a1] bg-[#fff4db] px-2 py-0.5 font-mono text-[11px] font-bold text-[#7c450d]">
                          <HighlightedText text={loc.pinCode} query={query} />
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-[#987e60]">
                        {sourceLabel(loc.source, language)}
                      </span>
                    </div>
                  </button>
                );
              })}

              {!loading && mode !== 'partial-pin' && query.trim().length >= 2 && results.length === 0 && (
                <div data-testid="kundali-location-empty" className="px-3.5 py-4 text-center text-xs text-[#705a42]">
                  <p className="font-semibold text-[#4e361c]">{t('noResults')}</p>
                  <p className="mt-1 text-[11px] text-[#80694e]">{t('noResultsHint')}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {selected && !manual && (
        <div
          data-testid="kundali-selected-location"
          className="rounded-xl border border-[#e5c997] bg-gradient-to-br from-[#fffaf0] to-[#fff1d4] p-3 text-xs text-[#51361b]"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[#3e2816]">
                <Navigation size={14} className="shrink-0 text-[#b46012]" aria-hidden="true" />
                <span>{selected.name}</span>
                {selected.pinCode && (
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs font-bold text-[#8a4d0e] ring-1 ring-[#e5c997]">
                    {selected.pinCode}
                  </span>
                )}
              </p>
              <p className="mt-1 text-xs text-[#705a42]">
                {[selected.locality, selected.district, selected.state].filter(Boolean).join(', ') || t('india')}
                {selected.branchType ? ` · ${selected.branchType}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-[38px] shrink-0 items-center rounded-lg border border-[#dec18f] bg-white px-3 py-1.5 text-xs font-semibold text-[#7a5020] hover:bg-[#fff6e5]"
            >
              {t('clearLocation')}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#ebd3a9] pt-2 text-[11px] text-[#755a3b]">
            {resolving || reversing ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#a45c10]">
                <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                {reversing ? t('findingPlace') : t('resolvingCoords')}
              </span>
            ) : Number.isFinite(selected.latitude) && Number.isFinite(selected.longitude) ? (
              <span className="font-mono">
                {selected.latitude?.toFixed(4)}° N, {selected.longitude?.toFixed(4)}° E
                {selected.approximate ? ` · ${t('approxShort')}` : ''}
              </span>
            ) : (
              <span className="font-semibold text-[#9a4b15]">{t('coordsUnavailable')}</span>
            )}
            <span className="text-[#8e7454]">{sourceLabel(selected.source, language)}</span>
          </div>
          {resolveNote && <p className="mt-1 text-[11px] text-[#8a4b14]">{resolveNote}</p>}
        </div>
      )}

      {mapOpen && (
        <div className="space-y-2 rounded-xl border border-[#e5c997] bg-[#fffaf2] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6e5232]">
            <p className="font-semibold">{t('mapInstructions')}</p>
            {reversing && (
              <span className="inline-flex items-center gap-1 text-[#a45c10]">
                <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                {t('findingPlace')}
              </span>
            )}
          </div>
          <LocationMap
            latitude={mapLat}
            longitude={mapLng}
            onPick={(lat, lng) => void handleMapPick(lat, lng)}
            ariaLabel={t('mapAriaLabel')}
          />
        </div>
      )}
    </div>
  );
}
