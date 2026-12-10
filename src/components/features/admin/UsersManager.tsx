"use client";

import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Reveal } from "@/components/motion";
import { Badge, Button, DataTable, PageHeader, Select, Tooltip, type Column } from "@/components/ui";
import { roles, type Role } from "@/constants/roles";
import { useI18n } from "@/hooks/useI18n";
import type { User } from "@/model/platform";
import { grantRole, revokeRole } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCurrentUserId, selectUsers } from "@/store/selectors";

function GrantRoleForm({ user }: { user: User }) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const [role, setRole] = useState("");
  const available = roles.filter((r) => !user.roles.includes(r));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role) return;
    if (await dispatch(grantRole(user.id, role as Role))) setRole("");
  };

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <Select
        className="w-48"
        aria-label={t.admin.grant}
        value={role}
        onChange={setRole}
        placeholder={t.common.select}
        searchable={false}
        emptyText={t.common.none}
        options={available.map((r) => ({ value: r, label: t.roles[r] }))}
      />
      <Button type="submit" variant="secondary" disabled={!role} aria-label={t.admin.grant}>
        +
      </Button>
    </form>
  );
}

/** Users and role assignments. */
export function UsersManager() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const me = useAppSelector(selectCurrentUserId);

  const columns: Column<User>[] = [
    {
      key: "name",
      header: t.common.name,
      cell: (u) => (
        <>
          <strong>
            {u.first} {u.last}
          </strong>
          <div className="text-xs text-charcoal-500">
            {u.email}
            {u.verified ? "" : ` · ${t.auth.unverified}`}
          </div>
        </>
      ),
    },
    {
      key: "roles",
      header: t.admin.roles,
      cell: (u) => (
        <div className="flex flex-wrap gap-1.5">
          {u.roles.map((r) => (
            <span key={r} className="inline-flex items-center gap-1">
              <Badge tone="green">{t.roles[r] ?? r}</Badge>
              {!(u.id === me && r === "super_admin") && (
                <Tooltip content={`${t.admin.revoke} · ${t.roles[r] ?? r}`}>
                  <button
                    type="button"
                    onClick={() => dispatch(revokeRole(u.id, r))}
                    aria-label={`${t.admin.revoke} ${t.roles[r] ?? r}`}
                    className="rounded p-0.5 text-red-700 hover:bg-red-50"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Tooltip>
              )}
            </span>
          ))}
        </div>
      ),
    },
    { key: "grant", header: t.admin.grant, cell: (u) => <GrantRoleForm user={u} /> },
  ];

  return (
    <RequirePermission anyOf={["users:manage"]}>
      <PageHeader title={t.admin.users} />
      <Reveal>
        <DataTable columns={columns} rows={users} rowKey={(u) => u.id} caption={t.admin.users} />
      </Reveal>
    </RequirePermission>
  );
}
