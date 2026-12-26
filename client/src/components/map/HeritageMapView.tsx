import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { HeritageCategory, HeritageLocation } from '@/types';

export interface MapMarkerItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  coverImageUrl: string;
  historicalPeriod: string;
  unescoStatus: boolean;
  category: Pick<HeritageCategory, 'id' | 'name' | 'slug' | 'colorHex' | 'icon'>;
  location: HeritageLocation;
}

function createColoredPin(colorHex: string) {
  return L.divIcon({
    className: 'custom-heritage-pin',
    html: `<div style="
      width: 28px; height: 28px; border-radius: 9999px 9999px 9999px 0;
      transform: rotate(-45deg);
      background: ${colorHex || '#B88224'};
      border: 2.5px solid #FDFCF9;
      box-shadow: 0 6px 14px rgba(15,28,46,0.35);
      display: flex; align-items: center; justify-content: center;
    "><div style="width:8px;height:8px;border-radius:9999px;background:#FDFCF9;transform:rotate(45deg);"></div></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -26],
  });
}

export function HeritageMapView({
  items,
  center = [19.5, 78.2],
  zoom = 5,
  height = '520px',
  selectedId,
  onSelect,
}: {
  items: MapMarkerItem[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  selectedId?: string | null;
  onSelect?: (item: MapMarkerItem) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const markerMapRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    const bounds: L.LatLngExpression[] = [];

    for (const item of items) {
      const { latitude, longitude } = item.location;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;

      const marker = L.marker([latitude, longitude], {
        icon: createColoredPin(item.category.colorHex),
      });

      const escape = (str: string) =>
        str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));

      const popupHtml = `
        <div style="font-family:Inter,system-ui,sans-serif;background:#fff;color:#0f1c2e;">
          <img src="${escape(item.coverImageUrl)}" alt="${escape(item.title)}" style="width:100%;height:120px;object-fit:cover;display:block;" onerror="this.src='/images/hero-hampi.jpg'"/>
          <div style="padding:12px;">
            <div style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${escape(item.category.colorHex)};margin-bottom:4px;">
              ${escape(item.category.name)}${item.unescoStatus ? ' • UNESCO' : ''}
            </div>
            <div style="font-weight:700;font-size:14px;line-height:1.25;margin-bottom:4px;">
              ${escape(item.title)}
            </div>
            <div style="font-size:11px;color:#516278;margin-bottom:8px;">
              ${escape(item.location.city)}, ${escape(item.location.state)} • ${escape(item.historicalPeriod)}
            </div>
            <a href="/heritage/${escape(item.slug)}" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#172740;background:#f5eac9;padding:5px 10px;border-radius:6px;text-decoration:none;">
              View Details →
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => onSelect?.(item));
      marker.addTo(layer);
      markerMapRef.current.set(item.id, marker);
      bounds.push([latitude, longitude]);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], Math.max(zoom, 11));
    } else if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 7 });
    }
  }, [items]);

  useEffect(() => {
    if (!selectedId || !mapRef.current) return;
    const marker = markerMapRef.current.get(selectedId);
    if (marker) {
      mapRef.current.setView(marker.getLatLng(), 9, { animate: true });
      marker.openPopup();
    }
  }, [selectedId]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full rounded-2xl overflow-hidden border border-border shadow-editorial bg-muted"
      aria-label="Interactive Heritage Map"
    />
  );
}
