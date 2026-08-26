"use client";

import { useEffect, useRef } from "react";
import type { Furnace } from "@/types/furnace";
import { FURNACE_STATUS_LABELS } from "@/types/furnace";

interface FurnaceMapProps {
  furnaces: Furnace[];
  height?: string;
  onFurnaceClick?: (furnace: Furnace) => void;
}

const STATUS_COLORS: Record<string, string> = {
  carbonization: "#C86B32",
  drying:        "#D99A45",
  cooling:       "#60A5FA",
  loading:       "#D99A45",
  available:     "#849B62",
  finished:      "#849B62",
  maintenance:   "#918B82",
  alert:         "#EF4444",
  offline:       "#52525b",
};

export function FurnaceMap({ furnaces, height = "500px", onFurnaceClick }: FurnaceMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);

  useEffect(() => {
    // Import Leaflet dynamically (SSR safety)
    let L: typeof import("leaflet") | null = null;
    let map: import("leaflet").Map | null = null;

    const init = async () => {
      if (mapInstanceRef.current) return;
      if (!mapRef.current) return;

      const leaflet = await import("leaflet");
      L = leaflet.default ?? leaflet;

      // Fix default marker icon paths (Next.js asset issue)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      // Center on first furnace with coords, or default to Curvelo MG
      const firstWithCoords = furnaces.find((f) => f.lat && f.lng);
      const center: [number, number] = firstWithCoords
        ? [firstWithCoords.lat!, firstWithCoords.lng!]
        : [-18.754, -44.420];

      map = L.map(mapRef.current, {
        center,
        zoom: 14,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mapInstanceRef.current = map as any;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map);

      // Add furnace markers
      furnaces.forEach((furnace) => {
        if (!furnace.lat || !furnace.lng || !L || !map) return;

        const color = STATUS_COLORS[furnace.status] ?? "#918B82";
        const isActive = ["carbonization", "drying", "cooling", "loading"].includes(furnace.status);

        const svgIcon = `
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
            <filter id="glow-${furnace.id}">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <path d="M16 0C7.163 0 0 7.163 0 16c0 5.888 3.166 11.028 7.887 13.84L16 40l8.113-10.16C28.834 27.028 32 21.888 32 16 32 7.163 24.837 0 16 0z" fill="${color}" opacity="${isActive ? 1 : 0.7}"/>
            <circle cx="16" cy="16" r="9" fill="rgba(0,0,0,0.3)"/>
            <text x="16" y="21" text-anchor="middle" font-size="12" fill="white" font-family="sans-serif" font-weight="bold">
              ${furnace.code.replace("F-", "")}
            </text>
            ${isActive ? `<circle cx="16" cy="16" r="12" fill="none" stroke="${color}" stroke-width="2" opacity="0.5"/>` : ""}
          </svg>
        `;

        const icon = L!.divIcon({
          html: svgIcon,
          className: "furnace-marker",
          iconSize: [32, 40],
          iconAnchor: [16, 40],
          popupAnchor: [0, -40],
        });

        const statusLabel = FURNACE_STATUS_LABELS[furnace.status];
        const tempText = furnace.currentTemperature !== null ? `${furnace.currentTemperature}°C` : "—";

        const popup = L!.popup({
          className: "furnace-popup",
          maxWidth: 260,
        }).setContent(`
          <div style="font-family: Inter, sans-serif; padding: 4px;">
            <div style="font-weight: 700; font-size: 14px; color: #E8E3D9; margin-bottom: 4px;">${furnace.name}</div>
            <div style="font-size: 11px; color: #918B82; margin-bottom: 8px;">${furnace.code} — ${furnace.location}</div>
            <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
              <span style="background: ${color}22; color: ${color}; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600;">${statusLabel}</span>
              <span style="font-size: 12px; color: #D99A45; font-weight: 600;">${tempText}</span>
            </div>
            ${furnace.progressPercentage > 0 ? `
              <div style="background: #242019; border-radius: 4px; height: 4px; margin-bottom: 4px;">
                <div style="background: ${color}; width: ${furnace.progressPercentage}%; height: 100%; border-radius: 4px;"></div>
              </div>
              <div style="font-size: 10px; color: #918B82;">${furnace.progressPercentage}% concluído</div>
            ` : ""}
            ${furnace.operatorName ? `<div style="font-size: 11px; color: #918B82; margin-top: 4px;">👤 ${furnace.operatorName}</div>` : ""}
          </div>
        `);

        const marker = L!.marker([furnace.lat!, furnace.lng!], { icon });
        marker.bindPopup(popup);

        if (onFurnaceClick) {
          marker.on("click", () => onFurnaceClick(furnace));
        }

        marker.addTo(map!);
      });
    };

    init();

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as import("leaflet").Map).remove();
        mapInstanceRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-madeira/50" style={{ height }}>
      {/* Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      />
      <style>{`
        .furnace-marker { background: transparent !important; border: none !important; }
        .furnace-popup .leaflet-popup-content-wrapper { 
          background: #1B1915; 
          border: 1px solid #30251C; 
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }
        .furnace-popup .leaflet-popup-tip { background: #30251C; }
        .furnace-popup .leaflet-popup-close-button { color: #918B82; }
        .leaflet-container { background: #141310; }
        .leaflet-control-zoom a { background: #1B1915; color: #E8E3D9; border-color: #30251C; }
        .leaflet-control-zoom a:hover { background: #242019; }
        .leaflet-control-attribution { background: rgba(20,19,16,0.8); color: #918B82; }
        .leaflet-control-attribution a { color: #C86B32; }
      `}</style>
      <div ref={mapRef} style={{ height: "100%", width: "100%" }} />
    </div>
  );
}
