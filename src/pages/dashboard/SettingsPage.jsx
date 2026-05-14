import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CirclePlus, KeyRound, LockKeyhole } from "lucide-react";
import ConsoleFooter from "../../components/layout/ConsoleFooter";
import StandaloneActionLayout from "../../components/layout/StandaloneActionLayout";
import { fetchAdminProfile, HARDCODED_ADMIN_PROFILE } from "../../api/adminProfile";
import { STORAGE_PIN_CONFIGURED_CLIENT } from "../../lib/settingsVerifyStorage";

/**
 * Standalone settings route (outside DashboardLayout) for security updates.
 * `pinConfigured` comes from GET /admin/me (see adminProfile.js); fallback keeps UI usable offline.
 */
export default function SettingsPage() {
  const [liveProfile, setLiveProfile] = useState(null);
  const [clientPinConfigured, setClientPinConfigured] = useState(false);

  const profile = liveProfile ?? HARDCODED_ADMIN_PROFILE;
  const pinConfigured = profile.pinConfigured === true || clientPinConfigured;

  const loadProfile = useCallback(async () => {
    try {
      const data = await fetchAdminProfile();
      setLiveProfile(data);
    } catch {
      /* keep fallback profile */
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_PIN_CONFIGURED_CLIENT) === "1") {
        setClientPinConfigured(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (liveProfile?.pinConfigured === true) {
      try {
        sessionStorage.removeItem(STORAGE_PIN_CONFIGURED_CLIENT);
      } catch {
        /* ignore */
      }
      setClientPinConfigured(false);
    }
  }, [liveProfile]);

  const createPinDisabledClasses =
    "relative cursor-not-allowed overflow-hidden rounded-xl bg-[color-mix(in_srgb,var(--dash-surface)_82%,black)] p-4 shadow-[inset_0_1px_0_rgba(16,185,129,0.03)] ring-1 ring-emerald-900/20 select-none dark:bg-[color-mix(in_srgb,var(--dash-surface)_65%,black)] dark:ring-emerald-950/35";

  const createPinActiveClasses =
    "group relative overflow-hidden rounded-xl bg-[var(--dash-surface)] p-4 shadow-[inset_0_1px_0_rgba(16,185,129,0.06)] ring-1 ring-emerald-400/[0.18] transition duration-200 hover:shadow-[0_12px_36px_-22px_rgba(16,185,129,0.28)] hover:ring-emerald-400/40 dark:ring-emerald-500/14 dark:hover:ring-emerald-400/40";

  return (
    <StandaloneActionLayout footer={<ConsoleFooter />} mainMaxClass="max-w-4xl" mainFill backdrop="ocean">
      <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-8">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[min(28rem,55vh)] w-[min(32rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.14),transparent_68%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.1),transparent_65%)]"
          aria-hidden
        />

        <div className="relative w-full max-w-[28rem] rounded-2xl bg-gradient-to-br from-violet-400/35 via-violet-500/15 to-cyan-400/30 p-px shadow-[0_24px_56px_-28px_rgba(0,0,0,0.55)] dark:from-violet-500/25 dark:via-transparent dark:to-cyan-500/20 sm:max-w-[32rem] lg:max-w-[56rem]">
          <article className="flex flex-col overflow-hidden rounded-[calc(1rem-1px)] bg-[color-mix(in_srgb,var(--dash-surface-2)_94%,transparent)] shadow-[inset_0_1px_0_rgba(167,139,250,0.08)] backdrop-blur-sm">
            <header className="relative border-b border-violet-400/[0.12] px-5 py-4 dark:border-violet-400/[0.1]">
              <span
                className="pointer-events-none absolute bottom-2 left-0 top-2 w-px bg-gradient-to-b from-violet-400/50 via-cyan-400/35 to-transparent"
                aria-hidden
              />
              <p className="pl-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[color-mix(in_srgb,var(--dash-text-muted)_92%,transparent)]">
                Security settings
              </p>
              <h1 className="mt-2 pl-3 text-xl font-bold tracking-[-0.02em] dash-text sm:text-2xl">Settings</h1>
              <p className="mt-2 pl-3 text-sm font-medium leading-snug text-[color-mix(in_srgb,var(--dash-text)_88%,var(--dash-text-muted))]">
                Password, PIN, or first-time PIN below.
              </p>
            </header>

            <div className="grid grid-cols-1 gap-3.5 p-5 sm:gap-4 lg:grid-cols-3">
              <Link
                to="/settings/update-password"
                className="group relative overflow-hidden rounded-xl bg-[var(--dash-surface)] p-4 shadow-[inset_0_1px_0_rgba(167,139,250,0.06)] ring-1 ring-violet-400/[0.14] transition duration-200 hover:shadow-[0_12px_36px_-22px_rgba(124,58,237,0.35)] hover:ring-violet-400/35 dark:ring-violet-500/15 dark:hover:ring-violet-400/35"
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100">
                  <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-violet-500/15 blur-2xl dark:bg-violet-400/10" />
                </div>
                <div className="relative flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--dash-surface-2)] shadow-sm ring-1 ring-violet-400/15 transition group-hover:ring-violet-400/35 dark:ring-violet-500/12">
                    <KeyRound className="h-5 w-5 text-violet-600/90 transition group-hover:text-violet-700 dark:text-violet-400 dark:group-hover:text-violet-300" strokeWidth={2} aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-base font-semibold tracking-tight text-[color-mix(in_srgb,var(--dash-text)_97%,transparent)]">
                      Update password
                    </p>
                  </div>
                </div>
              </Link>

              <Link
                to="/settings/update-pin"
                className="group relative overflow-hidden rounded-xl bg-[var(--dash-surface)] p-4 shadow-[inset_0_1px_0_rgba(34,211,238,0.06)] ring-1 ring-cyan-400/[0.14] transition duration-200 hover:shadow-[0_12px_36px_-22px_rgba(6,182,212,0.3)] hover:ring-cyan-400/35 dark:ring-cyan-500/15 dark:hover:ring-cyan-400/35"
              >
                <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100">
                  <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-cyan-500/15 blur-2xl dark:bg-cyan-400/10" />
                </div>
                <div className="relative flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--dash-surface-2)] shadow-sm ring-1 ring-cyan-400/15 transition group-hover:ring-cyan-400/35 dark:ring-cyan-500/12">
                    <LockKeyhole className="h-5 w-5 text-cyan-600/90 transition group-hover:text-cyan-700 dark:text-cyan-400 dark:group-hover:text-cyan-300" strokeWidth={2} aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-base font-semibold tracking-tight text-[color-mix(in_srgb,var(--dash-text)_97%,transparent)]">
                      Update PIN
                    </p>
                  </div>
                </div>
              </Link>

              {pinConfigured ? (
                <div
                  className={createPinDisabledClasses}
                  aria-disabled="true"
                  title="You already created a PIN"
                >
                  <div
                    className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] bg-black/[0.22] dark:bg-black/45"
                    aria-hidden
                  />
                  <div className="relative z-[2] flex items-start gap-3 opacity-[0.88]">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--dash-surface-2)] shadow-sm ring-1 ring-emerald-400/15 dark:ring-emerald-500/12">
                      <CirclePlus className="h-5 w-5 text-emerald-600/70 dark:text-emerald-400/70" strokeWidth={2} aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-base font-semibold tracking-tight text-[color-mix(in_srgb,var(--dash-text)_88%,transparent)]">
                        Create pin
                      </p>
                      <p className="mt-1 text-xs font-medium text-[color-mix(in_srgb,var(--dash-text-muted)_95%,transparent)]">
                        PIN already set
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <Link to="/settings/create-pin" className={createPinActiveClasses}>
                  <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100">
                    <div className="absolute -right-8 -top-10 h-24 w-24 rounded-full bg-emerald-500/15 blur-2xl dark:bg-emerald-400/10" />
                  </div>
                  <div className="relative flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--dash-surface-2)] shadow-sm ring-1 ring-emerald-400/18 transition group-hover:ring-emerald-400/45 dark:ring-emerald-500/12">
                      <CirclePlus className="h-5 w-5 text-emerald-600/90 transition group-hover:text-emerald-700 dark:text-emerald-400 dark:group-hover:text-emerald-300" strokeWidth={2} aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <p className="text-base font-semibold tracking-tight text-[color-mix(in_srgb,var(--dash-text)_97%,transparent)]">
                        Create pin
                      </p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </article>
        </div>
      </section>
    </StandaloneActionLayout>
  );
}
