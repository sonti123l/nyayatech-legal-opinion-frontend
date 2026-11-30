import { useSyncExternalStore } from "react";

// Minimal client-side store for draft editor state (no backend).
type DraftState = {
  draftGeneratedDate: string | null;
  editorBlocks: any;
  loader: boolean;
  fieldsDataForEditor: any[];
  fieldsDataForTemplate: any[];
  keyWordsExtracted: any[];
  missingFieldsNeedToFill: any[];
  fieldsThatGotFilled: any[];
};

let state: DraftState = {
  draftGeneratedDate: null,
  editorBlocks: null,
  loader: false,
  fieldsDataForEditor: [],
  fieldsDataForTemplate: [],
  keyWordsExtracted: [],
  missingFieldsNeedToFill: [],
  fieldsThatGotFilled: [],
};

const listeners = new Set<() => void>();
const set = (patch: Partial<DraftState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const actions = {
  setDraftGeneratedDate: (v: string | null) => set({ draftGeneratedDate: v }),
  setEditorBlocks: (v: any) => set({ editorBlocks: v }),
  setLoader: (v: boolean) => {
    if (state.loader !== v) set({ loader: v });
  },
  setFieldsDataForEditor: (v: any[]) => set({ fieldsDataForEditor: v }),
  setFieldsDataForTemplate: (v: any[]) => set({ fieldsDataForTemplate: v }),
  setKeyWordsExtracted: (v: any[]) => set({ keyWordsExtracted: v }),
  setMissingFieldsNeedToFill: (v: any[]) => set({ missingFieldsNeedToFill: v }),
  setFieldsThatGotFilled: (v: any[]) => set({ fieldsThatGotFilled: v }),
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => state;

export function useDraft() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...s, ...actions };
}
