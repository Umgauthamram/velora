import { buildTemplateDocument } from "./templates.ts";
import {
  DEFAULT_CAMPAIGN_FORMATS,
  type CampaignDocument,
  type CampaignLayer,
  type CampaignMaskStroke,
} from "./types.ts";

export const MAX_CAMPAIGN_HISTORY = 30;

export interface CampaignHistoryState {
  past: CampaignDocument[];
  present: CampaignDocument;
  future: CampaignDocument[];
  selectedLayerId: string | null;
  initialDocument: CampaignDocument;
}

export type CampaignAction =
  | { type: "INIT_DOCUMENT"; document: CampaignDocument }
  | { type: "SELECT_LAYER"; layerId: string | null }
  | {
      type: "UPDATE_LAYER";
      layerId: string;
      patch: Partial<CampaignLayer>;
      recordHistory?: boolean;
    }
  | { type: "ADD_LAYER"; layer: CampaignLayer }
  | { type: "DELETE_LAYER"; layerId: string }
  | { type: "DUPLICATE_LAYER"; layerId: string }
  | {
      type: "REORDER_LAYER";
      layerId: string;
      direction: "forward" | "backward";
    }
  | { type: "TOGGLE_VISIBILITY"; layerId: string }
  | { type: "TOGGLE_LOCK"; layerId: string }
  | { type: "ADD_MASK_STROKE"; stroke: CampaignMaskStroke }
  | { type: "CLEAR_MASK" }
  | { type: "REPLACE_DOCUMENT"; document: CampaignDocument }
  | { type: "RESET_DOCUMENT" }
  | { type: "UNDO" }
  | { type: "REDO" };

function pushHistory(
  state: CampaignHistoryState,
  nextPresent: CampaignDocument
): CampaignHistoryState {
  const nextPast = [...state.past, state.present].slice(-MAX_CAMPAIGN_HISTORY);
  return {
    ...state,
    past: nextPast,
    present: nextPresent,
    future: [],
  };
}

export function createInitialHistoryState(
  document: CampaignDocument
): CampaignHistoryState {
  return {
    past: [],
    present: document,
    future: [],
    selectedLayerId: null,
    initialDocument: document,
  };
}

export function campaignHistoryReducer(
  state: CampaignHistoryState,
  action: CampaignAction
): CampaignHistoryState {
  switch (action.type) {
    case "INIT_DOCUMENT":
      return createInitialHistoryState(action.document);

    case "SELECT_LAYER":
      return {
        ...state,
        selectedLayerId: action.layerId,
      };

    case "UPDATE_LAYER": {
      const hasPos = "x" in action.patch || "y" in action.patch;
      const nextLayers = state.present.layers.map((layer) =>
        layer.id === action.layerId
          ? {
              ...layer,
              ...action.patch,
              ...(hasPos && action.patch.userPositioned === undefined
                ? { userPositioned: true }
                : {}),
            }
          : layer
      );
      const nextDoc: CampaignDocument = {
        ...state.present,
        layers: nextLayers,
      };
      if (action.recordHistory === false) {
        return {
          ...state,
          present: nextDoc,
        };
      }
      return pushHistory(state, nextDoc);
    }

    case "ADD_LAYER": {
      const added: CampaignLayer = { ...action.layer, userCreated: true };
      const nextDoc: CampaignDocument = {
        ...state.present,
        layers: [...state.present.layers, added],
      };
      return {
        ...pushHistory(state, nextDoc),
        selectedLayerId: added.id,
      };
    }

    case "DELETE_LAYER": {
      const target = state.present.layers.find((l) => l.id === action.layerId);
      if (!target || target.type === "background" || target.locked) {
        return state;
      }
      const nextDoc: CampaignDocument = {
        ...state.present,
        layers: state.present.layers.filter((l) => l.id !== action.layerId),
      };
      return {
        ...pushHistory(state, nextDoc),
        selectedLayerId:
          state.selectedLayerId === action.layerId
            ? null
            : state.selectedLayerId,
      };
    }

    case "DUPLICATE_LAYER": {
      const idx = state.present.layers.findIndex(
        (l) => l.id === action.layerId
      );
      if (idx === -1) return state;
      const source = state.present.layers[idx];
      if (source.type === "background") return state;
      const copy: CampaignLayer = {
        ...source,
        id: `${source.type}-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
        name: `${source.name} copy`,
        x: source.x + 24,
        y: source.y + 24,
        locked: false,
        userCreated: true,
        userPositioned: true,
      };
      const nextLayers = [...state.present.layers];
      nextLayers.splice(idx + 1, 0, copy);
      const nextDoc: CampaignDocument = {
        ...state.present,
        layers: nextLayers,
      };
      return {
        ...pushHistory(state, nextDoc),
        selectedLayerId: copy.id,
      };
    }

    case "REORDER_LAYER": {
      const idx = state.present.layers.findIndex(
        (l) => l.id === action.layerId
      );
      if (idx === -1) return state;
      if (state.present.layers[idx].type === "background") return state;
      const targetIdx =
        action.direction === "forward" ? idx + 1 : Math.max(1, idx - 1);
      if (
        targetIdx === idx ||
        targetIdx < 1 ||
        targetIdx >= state.present.layers.length
      ) {
        return state;
      }
      const nextLayers = [...state.present.layers];
      const [moved] = nextLayers.splice(idx, 1);
      nextLayers.splice(targetIdx, 0, moved);
      return pushHistory(state, {
        ...state.present,
        layers: nextLayers,
      });
    }

    case "TOGGLE_VISIBILITY": {
      const nextLayers = state.present.layers.map((l) =>
        l.id === action.layerId ? { ...l, visible: !l.visible } : l
      );
      return pushHistory(state, {
        ...state.present,
        layers: nextLayers,
      });
    }

    case "TOGGLE_LOCK": {
      const nextLayers = state.present.layers.map((l) =>
        l.id === action.layerId ? { ...l, locked: !l.locked } : l
      );
      return pushHistory(state, {
        ...state.present,
        layers: nextLayers,
      });
    }

    case "ADD_MASK_STROKE": {
      const nextStrokes = [...(state.present.maskStrokes ?? []), action.stroke];
      return pushHistory(state, {
        ...state.present,
        maskStrokes: nextStrokes,
      });
    }

    case "CLEAR_MASK": {
      if ((state.present.maskStrokes ?? []).length === 0) return state;
      return pushHistory(state, {
        ...state.present,
        maskStrokes: [],
      });
    }

    case "REPLACE_DOCUMENT":
      return {
        ...pushHistory(state, action.document),
        selectedLayerId: null,
      };

    case "RESET_DOCUMENT":
      return {
        ...pushHistory(state, state.initialDocument),
        selectedLayerId: null,
      };

    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      return {
        ...state,
        past: nextPast,
        present: previous,
        future: [state.present, ...state.future].slice(0, MAX_CAMPAIGN_HISTORY),
        selectedLayerId: null,
      };
    }

    case "REDO": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      const nextFuture = state.future.slice(1);
      return {
        ...state,
        past: [...state.past, state.present].slice(-MAX_CAMPAIGN_HISTORY),
        present: next,
        future: nextFuture,
        selectedLayerId: null,
      };
    }

    default:
      return state;
  }
}

export function createDefaultCampaignDocument(
  sourceUrl: string,
  width = 1080,
  height = 1080
): CampaignDocument {
  const format =
    DEFAULT_CAMPAIGN_FORMATS.find(
      (f) => f.width === width && f.height === height
    ) ?? DEFAULT_CAMPAIGN_FORMATS[0];
  return buildTemplateDocument("luxury-editorial", format, sourceUrl);
}
