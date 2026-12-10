import { api, reportApiError } from "@/lib/api";
import type { PlatformSnapshot } from "@/model/platform";
import type { AppThunk } from "../store";
import { attempt, request } from "./shared";

/** Restore the fictional dataset on the server and sign out. */
export const resetDemo = (): AppThunk<Promise<boolean>> => (dispatch) => attempt(dispatch, "POST", "/demo/reset");

/** Full platform export (demo mode only). */
export const exportDemo = (): AppThunk<Promise<PlatformSnapshot | null>> => async () => {
  try {
    return await api<PlatformSnapshot>("GET", "/demo/export");
  } catch (error) {
    reportApiError(error);
    return null;
  }
};

/** Load a JSON export (also compatible with files saved from the standalone prototype). */
export const importDemo =
  (json: string): AppThunk<Promise<boolean>> =>
  async (dispatch) => {
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      return false;
    }
    try {
      await request(dispatch, "POST", "/demo/import", data);
      return true;
    } catch {
      return false;
    }
  };
