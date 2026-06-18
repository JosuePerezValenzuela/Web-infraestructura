import L from "leaflet";

const UMSS_BLUE = "#003770";

/**
 * Creates a custom divIcon styled as a modern badge/pin.
 * Clean pill shape with UMSS blue, shadow, and hover effect.
 */
export function createBlockIcon(blockName: string): L.DivIcon {
  const shortName = blockName.length > 20 ? blockName.slice(0, 18) + "…" : blockName;

  return L.divIcon({
    className: "",
    html: `
      <div class="block-marker" style="
        display: flex; flex-direction: column; align-items: center;
        transition: transform 0.2s ease;
        cursor: pointer;
      ">
        <div style="
          background: ${UMSS_BLUE};
          color: white;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: 12px;
          white-space: nowrap;
          max-width: 130px;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.3;
          letter-spacing: 0.02em;
          box-shadow: 0 2px 6px rgba(0,0,0,0.25), 0 1px 2px rgba(0,0,0,0.15);
          border: 1.5px solid rgba(255,255,255,0.25);
        ">${shortName}</div>
        <div style="
          width: 0; height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-top: 6px solid ${UMSS_BLUE};
          margin-top: -1px;
        "></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [65, 26],
    tooltipAnchor: [0, -32],
  });
}

/**
 * Creates a cluster icon showing the count of blocks at the same location.
 */
export function createClusterIcon(count: number): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        display: flex; flex-direction: column; align-items: center;
        cursor: pointer;
      ">
        <div style="
          background: ${UMSS_BLUE};
          color: white;
          font-size: 12px;
          font-weight: 700;
          min-width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 2px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3), 0 1px 3px rgba(0,0,0,0.15);
          border: 2px solid rgba(255,255,255,0.4);
          padding: 0 8px;
          line-height: 1;
        ">
          <span style="font-size: 13px;">${count}</span>
        </div>
        <div style="
          width: 0; height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-top: 6px solid ${UMSS_BLUE};
          margin-top: -2px;
        "></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [22, 40],
    tooltipAnchor: [0, -44],
  });
}
