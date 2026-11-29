'use client';

import { createContext, use } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  IGRPEntitySwitcher,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useIGRPSidebar,
  type IGRPEntity,
} from '@igrp/igrp-framework-react-design-system';
import type { IGRPSidebarDataArgs } from '@igrp/framework-next-types';

import { IGRPChromeI18nProvider, type IGRPChromeStringsOverrides } from '../i18n/context.js';
import { igrpBuildEntityHref } from '../lib/utils.js';
import { IGRPTemplateAppSwitcher } from './app-switcher.js';
import { IGRPTemplateMenus } from './menus.js';
import type { IGRPMenuLabels } from './menus.js';
import { IGRPTemplateNavUser, type IGRPNavUserLabels } from './nav-user.js';
import { IGRPSidebarError } from './sidebar-error.js';

const SidebarDataContext = createContext<IGRPSidebarDataArgs | undefined>(undefined);

/** The surrounding `IGRPSidebarDataProvider`'s data, or `undefined` outside one. */
export function useIGRPSidebarData(): IGRPSidebarDataArgs | undefined {
  return use(SidebarDataContext);
}

export interface IGRPSidebarLabelProps {
  /** Partial override of the chrome catalog's `menus` group. */
  menuLabels?: Partial<IGRPMenuLabels>;
  /** Partial override of the chrome catalog's `navUser` group. */
  navUserLabels?: Partial<IGRPNavUserLabels>;
}

/**
 * The entities the person can work in, shown at the top of the sidebar.
 * With one entity only its name shows; with more, a menu to switch.
 */
export interface IGRPSidebarEntityProps {
  /** Entities the person has access to. None (or an empty list): no entity block. */
  entities?: IGRPEntity[];
  /** Id of the current entity. Defaults to the first entity. */
  currentEntityId?: string;
  /** Called with the chosen entity id (not when the current one is chosen again). */
  onEntityChange?: (entityId: string) => void;
  /**
   * URL to open after a switch, from the chosen id and the current pathname;
   * the sidebar navigates there with `router.push`. A function, so it cannot
   * cross from a server component: use `entityHrefTemplate` there.
   */
  entityHref?: (entityId: string, currentPathname: string) => string;
  /**
   * Serialisable form of `entityHref`, used when it is absent: `{entity}` is
   * replaced by the encoded id and `{path}` by the current pathname (see
   * `igrpBuildEntityHref`). Opening «Início» when the page does not exist in
   * the new entity is the app's job: it needs server knowledge.
   */
  entityHrefTemplate?: string;
}

const SidebarEntityContext = createContext<IGRPSidebarEntityProps | undefined>(undefined);

export interface IGRPSidebarDataProviderProps
  extends IGRPSidebarLabelProps, IGRPSidebarEntityProps {
  /** Sidebar data; inherited from an enclosing provider when omitted. */
  data?: IGRPSidebarDataArgs;
  children: React.ReactNode;
}

/**
 * Supplies sidebar data to the `IGRPSidebar*` parts below it.
 * `IGRPLayoutSidebar` (in `@igrp/framework-next`) mounts it with the fetched data.
 */
export function IGRPSidebarDataProvider({
  data,
  menuLabels,
  navUserLabels,
  entities,
  currentEntityId,
  onEntityChange,
  entityHref,
  entityHrefTemplate,
  children,
}: IGRPSidebarDataProviderProps) {
  const parent = use(SidebarDataContext);
  const parentEntity = use(SidebarEntityContext);
  // Inherited as a whole when this provider sets none of them (the default
  // sidebar nests a provider inside the one the layout mounts).
  const entity =
    (entities ?? currentEntityId ?? onEntityChange ?? entityHref ?? entityHrefTemplate)
      ? { entities, currentEntityId, onEntityChange, entityHref, entityHrefTemplate }
      : parentEntity;
  const content = (
    <SidebarDataContext value={data ?? parent}>
      <SidebarEntityContext value={entity}>{children}</SidebarEntityContext>
    </SidebarDataContext>
  );
  if (!menuLabels && !navUserLabels) return content;
  const overrides: IGRPChromeStringsOverrides = { menus: menuLabels, navUser: navUserLabels };
  return <IGRPChromeI18nProvider overrides={overrides}>{content}</IGRPChromeI18nProvider>;
}

// ── Parts ──────────────────────────────────────────────────────────────────
// Header / content / footer regions are the design system's `SidebarHeader`,
// `SidebarContent` and `SidebarFooter`: they need no data, so there are no
// framework copies of them.

/** The sidebar frame (icon-collapsible, with its rail). */
export function IGRPSidebarRoot({ children, ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      {children}
      <SidebarRail />
    </Sidebar>
  );
}

/** Application switcher, from the sidebar data's `apps`, `appCode` and `appCenterUrl`. */
export function IGRPSidebarAppSwitcher() {
  const data = useIGRPSidebarData();
  return (
    <IGRPTemplateAppSwitcher
      apps={data?.apps}
      appCode={data?.appCode}
      appCenterUrl={data?.appCenterUrl}
    />
  );
}

/**
 * The entity switcher, from the sidebar provider's entity props. Renders
 * nothing without entities. Follows the sidebar's collapsed state.
 */
export function IGRPSidebarEntitySwitcher() {
  const entity = use(SidebarEntityContext);
  const { state, isMobile } = useIGRPSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const entities = entity?.entities;
  if (!entity || !entities?.length) return null;
  const { currentEntityId, onEntityChange, entityHref, entityHrefTemplate } = entity;

  const change = (id: string) => {
    if (id === (currentEntityId ?? entities[0]?.id)) return;
    onEntityChange?.(id);
    const href =
      entityHref?.(id, pathname) ??
      (entityHrefTemplate ? igrpBuildEntityHref(entityHrefTemplate, id, pathname) : undefined);
    if (href) router.push(href);
  };

  return (
    <IGRPEntitySwitcher
      entities={entities}
      currentId={currentEntityId ?? ''}
      onEntityChange={change}
      // The mobile drawer always shows the sidebar expanded.
      collapsed={state === 'collapsed' && !isMobile}
    />
  );
}

/**
 * The menu tree. `showSearch` defaults to the sidebar provider's data
 * (`showMenuSearch`); a value here overrides it.
 */
export function IGRPSidebarMenus({ showSearch }: { showSearch?: boolean }) {
  const data = useIGRPSidebarData();
  return (
    <IGRPTemplateMenus
      menus={data?.menuItems ?? []}
      showSearch={showSearch ?? data?.showMenuSearch}
      badges={data?.menuBadges}
    />
  );
}

/** The user menu, with the sidebar data's user and URLs. */
export function IGRPSidebarUser({
  items,
  showNotifications,
  showProfile,
  showSettings,
}: {
  /** Extra menu entries (`IGRPNavUserItem`), before sign-out. */
  items?: React.ReactNode;
  /**
   * Show the menu's Notifications entry. Defaults to the sidebar provider's
   * data (`showNotifications`); a value here overrides it.
   */
  showNotifications?: boolean;
  /** Show the Profile entry. Defaults to the data's `showProfile`; a value here overrides it. */
  showProfile?: boolean;
  /** Show the Settings entry. Defaults to the data's `showSettings`; a value here overrides it. */
  showSettings?: boolean;
}) {
  const data = useIGRPSidebarData();
  return (
    <IGRPTemplateNavUser
      variant="sidebar"
      user={data?.user}
      profileUrl={data?.profileUrl || undefined}
      notificationsUrl={data?.notificationsUrl || undefined}
      settingsUrl={data?.settingsUrl || undefined}
      logoutUrl={data?.logoutUrl || undefined}
      showNotifications={showNotifications ?? data?.showNotifications}
      showProfile={showProfile ?? data?.showProfile}
      showSettings={showSettings ?? data?.showSettings}
      items={items}
    />
  );
}

interface IGRPTemplateSidebarProps
  extends React.ComponentProps<typeof Sidebar>, IGRPSidebarLabelProps, IGRPSidebarEntityProps {
  /** Sidebar data. Optional inside `IGRPSidebarDataProvider`, whose data is used. */
  data?: IGRPSidebarDataArgs;
}

/**
 * The framework sidebar: the default composition of the `IGRPSidebar*` parts.
 * For a custom layout, compose the parts inside `IGRPSidebarDataProvider`, or
 * pass them as `children` of `IGRPLayoutSidebar`.
 */
function IGRPTemplateSidebar({
  data: dataProp,
  menuLabels,
  navUserLabels,
  entities,
  currentEntityId,
  onEntityChange,
  entityHref,
  entityHrefTemplate,
  ...props
}: IGRPTemplateSidebarProps) {
  const inherited = useIGRPSidebarData();
  const data = dataProp ?? inherited;
  // Render the retry surface rather than throwing. A throw from a client
  // component's render escapes to the nearest error boundary and takes the
  // whole segment with it — for a sidebar whose data simply has not arrived,
  // that is a page-level failure for a pane-level problem. IGRPSidebarError
  // already exists for exactly this and offers a router refresh.
  if (!data) return <IGRPSidebarError />;

  return (
    <IGRPSidebarDataProvider
      data={data}
      menuLabels={menuLabels}
      navUserLabels={navUserLabels}
      entities={entities}
      currentEntityId={currentEntityId}
      onEntityChange={onEntityChange}
      entityHref={entityHref}
      entityHrefTemplate={entityHrefTemplate}
    >
      <IGRPSidebarRoot {...props}>
        <SidebarHeader>
          {data.showAppSwitcher && <IGRPSidebarAppSwitcher />}
          <IGRPSidebarEntitySwitcher />
        </SidebarHeader>
        <SidebarContent>
          <IGRPSidebarMenus />
        </SidebarContent>
        <SidebarFooter>
          <IGRPSidebarUser />
        </SidebarFooter>
      </IGRPSidebarRoot>
    </IGRPSidebarDataProvider>
  );
}

export { IGRPTemplateSidebar, type IGRPTemplateSidebarProps };
