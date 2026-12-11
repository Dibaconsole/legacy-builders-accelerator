"use client";

import { useRef, useState } from "react";
import { ConfirmDialog, Select, useToast } from "@/components/ui";
import { env } from "@/config/env";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { homePathFor } from "@/services/permission.service";
import { viewAs } from "@/store/actions/auth.actions";
import { exportDemo, importDemo, resetDemo } from "@/store/actions/demo.actions";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { selectApplications, selectCurrentUserId, selectDemoAccounts, selectUsers } from "@/store/selectors";

/**
 * Gold demonstration bar: fictional-data notice, "View as" identity switcher,
 * JSON export / import and reset.
 */
export function DemoToolbar() {
  const { t, locale } = useI18n();
  const fr = locale === "fr";
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();
  const signedInUsers = useAppSelector(selectUsers);
  const demoAccounts = useAppSelector(selectDemoAccounts);
  // Visitors only receive the demo accounts list; staff also see every user.
  const users = demoAccounts.length ? demoAccounts : signedInUsers;
  const apps = useAppSelector(selectApplications);
  const current = useAppSelector(selectCurrentUserId);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!env.demoMode || !env.demoBar) return null;

  const options = [
    { value: "", label: fr ? "Visiteur (non connecté)" : "Visitor (signed out)" },
    ...users.map((u) => {
      const app = [...apps].reverse().find((a) => a.applicantId === u.id);
      const roles = u.roles.includes("founder") ? u.roles.filter((r) => r !== "applicant") : u.roles;
      const status = app && !u.roles.includes("founder") ? ` · ${t.status[app.status]}` : "";
      return { value: u.id, label: `${u.first} ${u.last} · ${roles.map((r) => t.roles[r] ?? r).join(", ")}${status}` };
    }),
  ];

  const switchTo = async (id: string) => {
    const user = await dispatch(viewAs(id || null));
    navigate(homePathFor(user, { apps: store.getState().applications }), { locale: user?.locale });
  };

  const onExport = async () => {
    const data = await dispatch(exportDemo());
    if (!data) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `legacy-builders-demo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    const ok = await dispatch(importDemo(await file.text()));
    if (fileRef.current) fileRef.current.value = "";
    if (!ok) return toast(t.common.error, { kind: "error" });
    toast(fr ? "Données chargées" : "Demo data loaded", { kind: "success" });
    const state = store.getState();
    const user = state.users.list.find((u) => u.id === state.users.current) ?? null;
    navigate(homePathFor(user, { apps: state.applications }));
  };

  const linkCls = "underline decoration-gold-500/60 underline-offset-2 hover:text-forest-900";

  return (
    <div className="bg-forest-50 px-4 py-1.5 text-xs text-forest-600">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span className="font-medium">{t.common.demoBanner}</span>
        <div className="flex items-center gap-1.5 font-semibold">
          <span className="whitespace-nowrap">{fr ? "Voir en tant que" : "View as"}</span>
          <Select
            size="sm"
            aria-label={fr ? "Voir en tant que" : "View as"}
            value={current ?? ""}
            onChange={switchTo}
            options={options}
            searchable={false}
            className="max-w-[62vw] border-gold-200 py-0.5 sm:w-72"
          />
        </div>
        <button type="button" onClick={onExport} className={linkCls}>
          {fr ? "Enregistrer les données" : "Save demo data"}
        </button>
        <label className={`cursor-pointer ${linkCls}`}>
          {fr ? "Charger" : "Load"}
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => onImport(e.target.files?.[0])} />
        </label>
        <button type="button" onClick={() => setConfirmReset(true)} className={linkCls}>
          {fr ? "Réinitialiser" : "Reset"}
        </button>
      </div>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={async () => {
          if (!(await dispatch(resetDemo()))) return;
          toast(fr ? "Données de démonstration réinitialisées" : "Demo data reset", { kind: "success" });
          navigate("");
        }}
        title={fr ? "Réinitialiser la démonstration ?" : "Reset the demonstration?"}
        description={
          fr
            ? "Toutes les données du serveur de démonstration seront remplacées par les données fictives d'origine."
            : "Every record on the demo server will be replaced by the original fictional data."
        }
        confirmLabel={fr ? "Réinitialiser" : "Reset"}
        cancelLabel={t.common.cancel}
      />
    </div>
  );
}
