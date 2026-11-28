import type { Lang, Org, Theme } from "../domain/types";
import type { Messages } from "../i18n/types";
import { LANG_NAMES } from "../i18n";
import { AccountMenu } from "./account/AccountMenu";
import { FlagIcon, GearIcon, HalfDiscIcon, SwapIcon } from "../ui/icons";
import type { AuthUser } from "../auth/types";

interface OrgBarProps {
  t: Messages;
  org: Org;
  lang: Lang;
  theme: Theme;
  user?: AuthUser;
  onSignOut?: () => void;
  pendingCovers: number;
  orgsOpen: boolean;
  onOpenOrgs: () => void;
  onOpenSettings: () => void;
  onOpenLang: () => void;
  onOpenCovers: () => void;
  onToggleTheme: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
}

export function OrgBar({
  t,
  org,
  lang,
  theme,
  user,
  onSignOut,
  menuOpen,
  onToggleMenu,
  pendingCovers,
  orgsOpen,
  onOpenOrgs,
  onOpenSettings,
  onOpenLang,
  onOpenCovers,
  onToggleTheme,
}: OrgBarProps) {
  const settingsLabel = t.settings(org.name);
  return (
    <div className="orgbar">
      <button
        className="orgsel"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={orgsOpen}
        onClick={onOpenOrgs}
      >
        <i className="dotmark" aria-hidden="true" />
        <span className="name">{org.name}</span>
        <span className="chev" aria-hidden="true">
          ▾
        </span>
      </button>
      <button className="ico" id="settings-btn" type="button" aria-label={settingsLabel} title={settingsLabel} onClick={onOpenSettings}>
        <GearIcon />
      </button>
      <button
        className="ico"
        id="lang-btn"
        type="button"
        aria-label={`${t.language}: ${LANG_NAMES[lang]}`}
        title={`${t.language}: ${LANG_NAMES[lang]}`}
        onClick={onOpenLang}
      >
        <FlagIcon lang={lang} />
      </button>
      <button
        className="ico"
        id="covers-btn"
        type="button"
        aria-haspopup="dialog"
        aria-label={pendingCovers > 0 ? `${t.covers} · ${pendingCovers}` : t.covers}
        title={t.covers}
        onClick={onOpenCovers}
      >
        <SwapIcon />
        {pendingCovers > 0 ? (
          <span className="badge" aria-hidden="true">
            {pendingCovers}
          </span>
        ) : null}
      </button>
      {user ? (
        <AccountMenu
          user={user}
          open={menuOpen}
          onToggle={onToggleMenu}
          onOpenSettings={() => {
            onToggleMenu();
            onOpenSettings();
          }}
          onSignOut={onSignOut}
        />
      ) : null}
      <button
        className="ico"
        id="theme-btn"
        type="button"
        aria-pressed={theme === "dark"}
        aria-label={theme === "dark" ? t.themeLight : t.themeDark}
        title={theme === "dark" ? t.themeLight : t.themeDark}
        onClick={onToggleTheme}
      >
        <HalfDiscIcon />
      </button>
    </div>
  );
}
