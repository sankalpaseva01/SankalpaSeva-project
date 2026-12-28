'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';

type Props = {
  latitude: number | null;
  longitude: number | null;
  onPick: (lat: number, lng: number) => void;
  ariaLabel: string;
};

const INDIA_CENTER: [number, number] = [20.5937, 78.9629];

export default function LocationMap({ latitude, longitude, onPick, ariaLabel }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  const hasCoords =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    !(latitude === 0 && longitude === 0);

  useEffect(() => {
    let active = true;
    const container = containerRef.current;
    if (!container) return;

    void import('leaflet').then((L) => {
      if (!active || !containerRef.current || mapRef.current) return;

      const pinIcon = L.divIcon({
        className: 'kundali-map-pin',
        html: `<div style="display:grid;place-items:center;width:32px;height:32px;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 6px rgba(75,45,18,.38));">
          <svg width="32" height="38" viewBox="0 0 32 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 1C7.716 1 1 7.716 1 16c0 10.688 13.68 20.533 14.263 20.946a1.27 1.27 0 0 0 1.474 0C17.32 36.533 31 26.688 31 16 31 7.716 24.284 1 16 1Z" fill="#c7660e" stroke="#fffaf0" stroke-width="2"/>
            <circle cx="16" cy="15.5" r="5.5" fill="#fffaf0"/>
          </svg>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const initialCenter: [number, number] = hasCoords ? [latitude as number, longitude as number] : INDIA_CENTER;
      const initialZoom = hasCoords ? 12 : 5;

      const map = L.map(containerRef.current, {
        center: initialCenter,
        zoom: initialZoom,
        scrollWheelZoom: true,
        attributionControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const placeMarker = (lat: number, lng: number) => {
        if (!markerRef.current) {
          const marker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(map);
          marker.on('dragend', () => {
            const pos = marker.getLatLng();
            onPickRef.current(pos.lat, pos.lng);
          });
          markerRef.current = marker;
        } else {
          markerRef.current.setLatLng([lat, lng]);
        }
      };

      if (hasCoords) {
        placeMarker(latitude as number, longitude as number);
      }

      map.on('click', (event) => {
        placeMarker(event.latlng.lat, event.latlng.lng);
        onPickRef.current(event.latlng.lat, event.latlng.lng);
      });

      mapRef.current = map;
      // Ensure tiles render properly if container just became visible
      window.setTimeout(() => {
        map.invalidateSize();
      }, 120);
    });

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
    // Initialize map once; coordinate updates are handled in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    void import('leaflet').then((L) => {
      if (!mapRef.current) return;
      if (!hasCoords) {
        if (markerRef.current) {
          markerRef.current.remove();
          markerRef.current = null;
        }
        mapRef.current.setView(INDIA_CENTER, 5, { animate: true });
        return;
      }

      const lat = latitude as number;
      const lng = longitude as number;
      if (!markerRef.current) {
        const pinIcon = L.divIcon({
          className: 'kundali-map-pin',
          html: `<div style="display:grid;place-items:center;width:32px;height:32px;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 6px rgba(75,45,18,.38));">
            <svg width="32" height="38" viewBox="0 0 32 38" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 1C7.716 1 1 7.716 1 16c0 10.688 13.68 20.533 14.263 20.946a1.27 1.27 0 0 0 1.474 0C17.32 36.533 31 26.688 31 16 31 7.716 24.284 1 16 1Z" fill="#c7660e" stroke="#fffaf0" stroke-width="2"/>
              <circle cx="16" cy="15.5" r="5.5" fill="#fffaf0"/>
            </svg>
          </div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        const marker = L.marker([lat, lng], { draggable: true, icon: pinIcon }).addTo(mapRef.current);
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          onPickRef.current(pos.lat, pos.lng);
        });
        markerRef.current = marker;
      } else {
        const current = markerRef.current.getLatLng();
        if (Math.abs(current.lat - lat) > 1e-6 || Math.abs(current.lng - lng) > 1e-6) {
          markerRef.current.setLatLng([lat, lng]);
        }
      }

      const currentCenter = mapRef.current.getCenter();
      if (Math.abs(currentCenter.lat - lat) > 1e-4 || Math.abs(currentCenter.lng - lng) > 1e-4) {
        const targetZoom = Math.max(mapRef.current.getZoom(), 12);
        mapRef.current.setView([lat, lng], targetZoom, { animate: true });
      }
    });
  }, [hasCoords, latitude, longitude]);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label={ariaLabel}
      data-testid="kundali-location-map"
      className="z-0 h-64 w-full rounded-xl border border-[#dfcaa8] bg-[#f7ecda] sm:h-72"
    />
  );
}
