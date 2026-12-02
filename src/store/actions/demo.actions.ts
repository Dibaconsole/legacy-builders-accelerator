import { createSeed } from "@/data/seed";
import type { PlatformSnapshot } from "@/model/platform";
import { isSnapshot, snapshotReplaced, toSnapshot, type AppThunk } from "../store";

/** Restore the fictional dataset and sign out. */
export const resetDemo = (): AppThunk => (dispatch) => {
  dispatch(snapshotReplaced({ ...createSeed(), current: null }));
};

export const exportDemo = (): AppThunk<PlatformSnapshot> => (_dispatch, getState) => toSnapshot(getState());

/** Load a JSON export (also compatible with files saved from the standalone prototype). */
export const importDemo =
  (json: string): AppThunk<boolean> =>
  (dispatch) => {
    try {
      const data: unknown = JSON.parse(json);
      if (!isSnapshot(data)) return false;
      dispatch(snapshotReplaced(data));
      return true;
    } catch {
      return false;
    }
  };
