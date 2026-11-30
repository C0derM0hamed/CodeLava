import { asc, eq } from "drizzle-orm";
import { ChevronDown, Shield, UserPlus } from "lucide-react";
import { Badge, Label, PageHeading, Panel } from "@/components/admin/ui/frame";
import { DeleteButton, MutationForm } from "@/components/admin/ui/mutation-form";
import { buttonClass, inputClass } from "@/components/admin/ui/styles";
import { db } from "@/db";
import { roles, users } from "@/db/schema";
import { getAdminTranslations } from "@/server/admin-locale";
import { deleteRole, saveRole, saveUser } from "@/server/auth/manage";
import { allPermissions } from "@/server/auth/permissions";
import { requirePermission } from "@/server/auth/session";

type Role = typeof roles.$inferSelect;
type Member = {
  id: string;
  name: string;
  active: boolean;
  email: string;
  locale: string;
  roleId: string;
  roleName: string;
};
type AdminT = Awaited<ReturnType<typeof getAdminTranslations>>;

export default async function AccessPage() {
  const [actor, t] = await Promise.all([
    requirePermission("users:manage"),
    getAdminTranslations(),
  ]);
  const [rolesList, members] = await Promise.all([
    db.select().from(roles).orderBy(asc(roles.name)),
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        active: users.active,
        locale: users.locale,
        roleId: users.roleId,
        roleName: roles.name,
      })
      .from(users)
      .innerJoin(roles, eq(roles.id, users.roleId))
      .orderBy(asc(users.email)),
  ]);
  const manageable = rolesList.filter((role) =>
    role.permissions.every(
      (permission) => actor.permissions.includes("*") || actor.permissions.includes(permission),
    ),
  );
  const allowed = allPermissions.filter(
    (permission) => actor.permissions.includes("*") || actor.permissions.includes(permission),
  );

  return (
    <>
      <PageHeading
        eyebrow={t("nav.groups.administration")}
        title={t("access.title")}
        detail={t("access.detail")}
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel title={t("access.users")}>
          <div className="grid gap-3">
            <details className="group rounded-xl border border-line-strong bg-obsidian-900/75 p-3">
              <summary className={`${buttonClass} cursor-pointer justify-between`}>
                <span className="inline-flex items-center gap-2">
                  <UserPlus size={15} aria-hidden />
                  <span>{t("access.addUser")}</span>
                </span>
                <ChevronDown size={15} className="text-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-4 border-t border-line pt-4">
                <UserForm roles={manageable} t={t} />
              </div>
            </details>

            {members.map((member) => (
              <details
                key={member.id}
                className="group rounded-xl border border-line bg-obsidian-900/55 p-3.5 transition-colors hover:border-line-strong"
              >
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-medium text-ash-50">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="break-all font-semibold">{member.name}</span>
                    <Badge tone={member.active ? "lava" : "neutral"}>
                      {member.roleName}
                      {member.active ? "" : ` · ${t("access.inactive")}`}
                    </Badge>
                  </div>
                  <ChevronDown size={15} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-2 break-all text-xs text-muted" dir="ltr">
                  {member.email}
                </p>
                {manageable.some((role) => role.id === member.roleId) && (
                  <div className="mt-4 border-t border-line pt-4">
                    <UserForm member={member} roles={manageable} t={t} />
                  </div>
                )}
              </details>
            ))}
          </div>
        </Panel>

        <Panel title={t("access.roles")}>
          <div className="grid gap-3">
            <details className="group rounded-xl border border-line-strong bg-obsidian-900/75 p-3">
              <summary className={`${buttonClass} cursor-pointer justify-between`}>
                <span className="inline-flex items-center gap-2">
                  <Shield size={15} aria-hidden />
                  <span>{t("access.addCustomRole")}</span>
                </span>
                <ChevronDown size={15} className="text-muted transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="mt-4 border-t border-line pt-4">
                <RoleForm permissions={allowed} t={t} />
              </div>
            </details>

            {rolesList.map((role) => (
              <details
                key={role.id}
                className="group rounded-xl border border-line bg-obsidian-900/55 p-3.5 transition-colors hover:border-line-strong"
              >
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 text-sm font-medium text-ash-50">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{role.name}</span>
                    <Badge tone={role.system ? "info" : "neutral"}>
                      {role.system ? t("access.systemRole") : role.key}
                    </Badge>
                  </div>
                  <ChevronDown size={15} className="shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="mt-4 grid gap-3 border-t border-line pt-4">
                  {role.system || !manageable.some((item) => item.id === role.id) ? (
                    <p className="break-words rounded-lg border border-line bg-obsidian-950/70 p-3 font-mono text-xs leading-relaxed text-muted" dir="ltr">
                      {role.permissions.includes("*")
                        ? t("access.allPermissions")
                        : role.permissions.join(", ") || t("access.noPermissions")}
                    </p>
                  ) : (
                    <>
                      <RoleForm role={role} permissions={allowed} t={t} />
                      <div className="border-t border-line pt-3">
                        <DeleteButton
                          item={t("access.deleteRoleItem")}
                          action={deleteRole.bind(null, role.id)}
                        />
                      </div>
                    </>
                  )}
                </div>
              </details>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}

function UserForm({ member, roles, t }: { member?: Member; roles: Role[]; t: AdminT }) {
  const id = member?.id ?? null;
  return (
    <MutationForm
      success={id ? t("access.userUpdated") : t("access.userCreated")}
      label={id ? t("access.saveUser") : t("access.createUser")}
      action={async (form) => {
        "use server";
        return saveUser({
          id,
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          roleId: form.get("roleId"),
          locale: form.get("locale"),
          active: form.get("active") === "on",
        });
      }}
    >
      <Label title={t("access.name")}>
        <input className={inputClass} name="name" defaultValue={member?.name} maxLength={120} required />
      </Label>
      <Label title={t("access.emailAddress")}>
        <input className={inputClass} name="email" type="email" dir="ltr" defaultValue={member?.email} required />
      </Label>
      <Label title={member ? t("access.newPasswordOptional") : t("access.initialPassword")}>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          className={inputClass}
          minLength={12}
          required={!member}
        />
      </Label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label title={t("access.role")}>
          <select
            className={inputClass}
            name="roleId"
            defaultValue={member?.roleId ?? roles.find((role) => role.key === "viewer")?.id}
            required
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </Label>
        <Label title={t("access.locale")}>
          <select className={inputClass} name="locale" defaultValue={member?.locale ?? "en"}>
            <option value="en">{t("common.english")}</option>
            <option value="ar">{t("common.arabic")}</option>
          </select>
        </Label>
      </div>
      <label className="flex items-center gap-2.5 text-sm text-ash-200">
        <input
          type="checkbox"
          name="active"
          defaultChecked={member?.active ?? true}
          className="size-4 rounded accent-lava-500"
        />
        {t("access.activeAccount")}
      </label>
    </MutationForm>
  );
}

function RoleForm({ role, permissions, t }: { role?: Role; permissions: string[]; t: AdminT }) {
  const id = role?.id ?? null;
  return (
    <MutationForm
      success={id ? t("access.roleUpdated") : t("access.roleCreated")}
      label={id ? t("access.saveRole") : t("access.createRole")}
      action={async (form) => {
        "use server";
        return saveRole({
          id,
          name: form.get("name"),
          key: form.get("key"),
          permissions: form.getAll("permission"),
        });
      }}
    >
      <Label title={t("access.roleName")}>
        <input className={inputClass} name="name" defaultValue={role?.name} maxLength={96} required />
      </Label>
      <Label title={t("access.roleKey")}>
        <input
          className={inputClass}
          name="key"
          dir="ltr"
          defaultValue={role?.key}
          pattern="[a-z][a-z0-9\-]{1,47}"
          required
        />
      </Label>
      <fieldset className="grid max-h-52 gap-1.5 overflow-y-auto rounded-xl border border-line bg-obsidian-950/75 p-3">
        <legend className="px-1.5 text-xs font-semibold text-ash-200">{t("access.permissions")}</legend>
        {permissions.map((permission) => (
          <label key={permission} className="flex items-center gap-2.5 rounded-lg px-2 py-1 font-mono text-xs text-ash-200 hover:bg-obsidian-800/70" dir="ltr">
            <input
              type="checkbox"
              className="size-4 accent-lava-500"
              name="permission"
              value={permission}
              defaultChecked={role?.permissions.includes(permission)}
            />
            {permission}
          </label>
        ))}
      </fieldset>
    </MutationForm>
  );
}
