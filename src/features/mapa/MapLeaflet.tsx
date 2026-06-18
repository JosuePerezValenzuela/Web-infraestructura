"use client";

import { MapContainer, TileLayer, Marker, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useCallback } from "react";
import { createBlockIcon, createClusterIcon } from "@/features/mapa/blockMarker";
import type { BlockWithCoords } from "@/features/mapa/types";
import L from "leaflet";

type MapLeafletProps = {
  blocks: BlockWithCoords[];
  selectedBlock: { id: number; lat: number; lng: number } | null;
  campusCenter?: [number, number] | null;
  onMarkerClick: (blockId: number) => void;
};

const TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>';

const CARD_STYLES_ID = "leaflet-mapa-styles";

function injectCardStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(CARD_STYLES_ID)) return;
  const style = document.createElement("style");
  style.id = CARD_STYLES_ID;
  style.textContent = `
    .mapa-tooltip {
      background: white !important;
      border: none !important;
      border-radius: 10px !important;
      padding: 0 !important;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15), 0 1px 4px rgba(0,0,0,0.1) !important;
      font-family: inherit !important;
      min-width: 180px;
      max-width: 260px;
    }
    .mapa-tooltip::before { display: none !important; }
    .mapa-tooltip .leaflet-tooltip-content {
      margin: 0 !important;
      padding: 0 !important;
    }
    .block-marker:hover > div:first-child {
      background: #002855 !important;
    }
    .tooltip-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 100%;
    }
    .tooltip-detail {
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }
    .mapa-popup .leaflet-popup-content-wrapper {
      border-radius: 10px !important;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2) !important;
      padding: 0 !important;
    }
    .mapa-popup .leaflet-popup-content {
      margin: 0 !important;
      min-width: 220px;
    }
    .mapa-popup .leaflet-popup-tip {
      box-shadow: none !important;
    }
    .cluster-item:hover {
      background: #f0f4ff !important;
    }
  `;
  document.head.appendChild(style);
}

type BlockGroup = {
  key: string;
  lat: number;
  lng: number;
  blocks: BlockWithCoords[];
};

function MapContent({ blocks, selectedBlock, campusCenter, onMarkerClick }: MapLeafletProps) {
  const map = useMap();
  const clickRef = useRef(onMarkerClick);
  clickRef.current = onMarkerClick;

  // Inject card styles once
  useEffect(() => { injectCardStyles(); }, []);

  // Group blocks by coordinate (5 decimal precision)
  const groups = useMemo(() => {
    const groupsMap = new Map<string, BlockGroup>();
    blocks.forEach((b) => {
      const key = `${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;
      if (!groupsMap.has(key)) {
        groupsMap.set(key, { key, lat: b.lat, lng: b.lng, blocks: [] });
      }
      groupsMap.get(key)!.blocks.push(b);
    });
    return Array.from(groupsMap.values());
  }, [blocks]);

  // Delegated click listener for cluster popup items
  useEffect(() => {
    const container = map.getContainer();
    const handler = (e: Event) => {
      const target = (e.target as HTMLElement).closest("[data-block-id]");
      if (target) {
        const blockId = Number(target.getAttribute("data-block-id"));
        clickRef.current(blockId);
        map.closePopup();
      }
    };
    container.addEventListener("click", handler);
    return () => container.removeEventListener("click", handler);
  }, [map]);

  // Fly to campus center when campus changes (smooth animation)
  useEffect(() => {
    if (campusCenter) {
      map.flyTo(campusCenter, 15, { animate: true, duration: 1.5 });
    }
  }, [campusCenter, map]);

  // Fly to selected block
  useEffect(() => {
    if (selectedBlock) {
      map.flyTo([selectedBlock.lat, selectedBlock.lng], 18, { animate: true, duration: 1 });
    }
  }, [selectedBlock, map]);

  // Handle cluster click — show popup at the marker point
  const handleClusterClick = useCallback(
    (group: BlockGroup, latlng: L.LatLng) => {
      const listHtml = group.blocks
        .map(
          (b) =>
            `<div data-block-id="${b.id}" class="cluster-item" style="padding: 8px 12px; border-bottom: 1px solid #f0f0f0; cursor: pointer; font-size: 12px; display: flex; justify-content: space-between; align-items: center; transition: background 0.15s;">
              <span style="font-weight: 600; color: #003770;">${b.nombre}</span>
              <span style="color: #888; font-size: 10px; white-space: nowrap;">${b.tipo_bloque_nombre}</span>
            </div>`
        )
        .join("");

      L.popup({
        className: "mapa-popup",
        maxWidth: 300,
        minWidth: 240,
        closeButton: true,
        offset: [0, -6],
      })
        .setLatLng(latlng)
        .setContent(`
          <div style="padding: 12px 0 0;">
            <div style="padding: 0 14px 10px; font-size: 13px; font-weight: 700; color: #003770; border-bottom: 2px solid #003770; display: flex; align-items: center; gap: 6px;">
              <span style="background: #003770; color: white; border-radius: 50%; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px;">${group.blocks.length}</span>
              Bloques en esta ubicación
            </div>
            <div style="max-height: 240px; overflow-y: auto;">
              ${listHtml}
            </div>
          </div>
        `)
        .openOn(map);
    },
    [map]
  );

  return (
    <>
      <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
      {groups.map((group) => {
        if (group.blocks.length === 1) {
          const block = group.blocks[0];
          return (
            <Marker
              key={block.id}
              position={[block.lat, block.lng]}
              icon={createBlockIcon(block.nombre)}
              eventHandlers={{
                click: () => clickRef.current(block.id),
              }}
            >
              <Tooltip
                permanent={false}
                direction="top"
                offset={[0, -14]}
                opacity={1}
                className="mapa-tooltip"
              >
                <div style={{ padding: "10px 12px", minWidth: 160, maxWidth: 240 }}>
                  <div className="tooltip-name" style={{ fontWeight: 700, fontSize: 13, color: "#003770", marginBottom: 4 }}>
                    {block.nombre}
                  </div>
                  <div className="tooltip-detail" style={{ fontSize: 11, color: "#555", lineHeight: 1.5 }}>
                    <div>{block.facultad_nombre}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                      <span>{block.tipo_bloque_nombre}</span>
                      <span style={{ color: "#888" }}>
                        {block.pisos} piso{block.pisos !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </Tooltip>
            </Marker>
          );
        }

        // Cluster: multiple blocks at same location
        return (
          <Marker
            key={group.key}
            position={[group.lat, group.lng]}
            icon={createClusterIcon(group.blocks.length)}
            eventHandlers={{
              click: (e) => handleClusterClick(group, e.latlng),
            }}
          >
            <Tooltip
              permanent={false}
              direction="top"
              offset={[0, -18]}
              opacity={1}
              className="mapa-tooltip"
            >
              <div style={{ padding: "8px 12px", minWidth: 150, maxWidth: 240 }}>
                <div className="tooltip-name" style={{ fontWeight: 700, fontSize: 12, color: "#003770", marginBottom: 2 }}>
                  {group.blocks.length} bloques
                </div>
                <div className="tooltip-detail" style={{ fontSize: 11, color: "#555", lineHeight: 1.4 }}>
                  {group.blocks.map((b) => b.nombre).join(", ")}
                </div>
              </div>
            </Tooltip>
          </Marker>
        );
      })}
    </>
  );
}

export default function MapLeaflet(props: MapLeafletProps) {
  const DEFAULT_CENTER: [number, number] = [-17.393, -66.145];
  const DEFAULT_ZOOM = 14;

  return (
    <div className="h-full w-full">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        scrollWheelZoom
        className="h-full w-full"
      >
        <MapContent {...props} />
      </MapContainer>
    </div>
  );
}
