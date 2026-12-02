'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

export default function IndiaCraftMap({ products = [], selectedId, onSelectProduct }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      const L = (await import('leaflet')).default;
      if (!isMounted || !containerRef.current) return;

      if (!mapRef.current) {
        mapRef.current = L.map(containerRef.current, {
          center: [22.4, 79.2],
          zoom: 5,
          minZoom: 4,
          maxZoom: 12,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(mapRef.current);

        layerGroupRef.current = L.layerGroup().addTo(mapRef.current);
      }

      const layerGroup = layerGroupRef.current;
      layerGroup.clearLayers();

      for (const p of products) {
        if (!Array.isArray(p.coordinates) || p.coordinates.length !== 2) continue;
        const isSelected = p.id === selectedId;
        const hasGi = Boolean(p.giRecordId);

        const marker = L.circleMarker(p.coordinates, {
          radius: isSelected ? 12 : 8,
          color: '#0f172a',
          weight: isSelected ? 3 : 2,
          fillColor: hasGi ? '#d4af37' : '#0d9488',
          fillOpacity: 0.92,
        });

        const popupHtml = `
          <div style="min-width:210px;padding:4px;">
            <img src="${p.image}" alt="${p.name}" style="width:100%;height:100px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />
            <div style="font-weight:700;font-size:14px;color:#0f172a;">${p.name}</div>
            <div style="font-size:12px;color:#475569;margin-top:2px;">${p.district}, ${p.state}</div>
            <div style="font-size:11px;color:#0f766e;font-weight:600;margin-top:4px;">${p.category}</div>
            <div style="margin-top:8px;">
              <a href="/explore/${p.slug || p.id}" style="display:inline-block;background:#0f172a;color:#ebd29a;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">
                View Craft Details →
              </a>
            </div>
          </div>
        `;

        marker.bindPopup(popupHtml, { className: 'craft-popup' });
        marker.on('click', () => {
          if (onSelectProduct) onSelectProduct(p);
        });
        marker.addTo(layerGroup);

        if (isSelected) {
          marker.openPopup();
          mapRef.current.panTo(p.coordinates, { animate: true });
        }
      }
    }

    initMap();

    return () => {
      isMounted = false;
    };
  }, [products, selectedId, onSelectProduct]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-[520px] w-full rounded-2xl border border-ivory-300 shadow-premium overflow-hidden bg-ivory-100"
    />
  );
}
