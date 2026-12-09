"use client"

import type { Row, RowData } from "./tanstack.js"

import { IGRPDataTableButtonAlert, IGRPDataTableButtonLink, IGRPDataTableButtonModal } from "./action-button-icon.js"
import {
  IGRPDataTableDropdownMenu,
  IGRPDataTableDropdownMenuAlert,
  IGRPDataTableDropdownMenuLink,
  IGRPDataTableDropdownMenuModal,
  IGRPDataTableDropdownMenuNode,
  type IGRPDataTableActionDropdown,
} from "./action-dropdown-menu.js"
import { IGRPDataTableActionSheet } from "./action-sheet.js"
import type { IGRPDataTableAction } from "./types.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { useIGRPCoarsePointer } from "../../../hooks/use-coarse-pointer.js"

interface IGRPDataTableRowActionsCellProps<TData extends RowData> {
  row: Row<TData>
  actions: IGRPDataTableAction<TData>[]
  /** The row's name, for «Ações para {name}» on the ⋯ trigger. */
  rowLabel?: string
}

/**
 * Renders inline icon buttons (≤2 actions) or a dropdown (>2 actions) for a single row.
 * Lives in its own file (no `"use no memo"` directive) so the React Compiler can
 * memoize per-row renders — the parent `IGRPDataTable` opts out of compiler memoization
 * because `useReactTable` mutates state in ways the compiler can't reason about.
 * @internal
 */
function IGRPDataTableRowActionsCell<TData extends RowData>({
  row,
  actions,
  rowLabel,
}: IGRPDataTableRowActionsCellProps<TData>) {
  const i18n = useIGRPi18n()
  // Touch screens get a bottom sheet, a mouse gets the dropdown: same name, same order.
  const coarsePointer = useIGRPCoarsePointer()
  const visibleActions = actions.filter((a) => !a.hidden?.(row))
  if (visibleActions.length === 0) return null

  if (visibleActions.length <= 2) {
    return (
      <div className="flex items-center gap-1">
        {visibleActions.map((action, i) => {
          if (action.type === "link") {
            return (
              <IGRPDataTableButtonLink
                key={i}
                href={action.href(row)}
                icon={action.icon ?? "Eye"}
                labelTrigger={action.label}
                disabled={action.disabled?.(row)}
              />
            )
          }
          if (action.type === "alert") {
            return (
              <IGRPDataTableButtonAlert
                key={i}
                icon={action.icon ?? "Trash2"}
                labelTrigger={action.label}
                modalTitle={action.title}
                onClickConfirm={() => action.onConfirm(row)}
                disabled={action.disabled?.(row)}
              >
                {action.description}
              </IGRPDataTableButtonAlert>
            )
          }
          if (action.type === "modal") {
            return (
              <IGRPDataTableButtonModal
                key={i}
                icon={action.icon ?? "Edit"}
                labelTrigger={action.label}
                disabled={action.disabled?.(row)}
                render={(close) => action.render(row, close)}
                showConfirm={false}
              />
            )
          }
          if (action.type === "custom") {
            return <span key={i}>{action.render(row)}</span>
          }
          return null
        })}
      </div>
    )
  }

  const menuLabel = rowLabel
    ? igrpFormatMessage(i18n.dataTable.actionsFor, { name: rowLabel })
    : i18n.dataTable.openActions
  if (coarsePointer) return <IGRPDataTableActionSheet row={row} actions={visibleActions} label={menuLabel} />

  // >2 actions: dropdown
  const dropdownItems: IGRPDataTableActionDropdown[] = []
  for (const action of visibleActions) {
    if (action.type === "link") {
      dropdownItems.push({
        component: IGRPDataTableDropdownMenuLink,
        props: {
          labelTrigger: action.label,
          href: action.href(row),
          icon: action.icon,
          showIcon: !!action.icon,
          disabled: action.disabled?.(row),
        },
      })
    } else if (action.type === "alert") {
      dropdownItems.push({
        component: IGRPDataTableDropdownMenuAlert,
        props: {
          labelTrigger: action.label,
          icon: action.icon,
          disabled: action.disabled?.(row),
          modalTitle: action.title,
          children: action.description,
          onClickConfirm: () => action.onConfirm(row),
        },
      })
    } else if (action.type === "modal") {
      const capturedRender = action.render
      dropdownItems.push({
        component: IGRPDataTableDropdownMenuModal,
        props: {
          labelTrigger: action.label,
          icon: action.icon,
          disabled: action.disabled?.(row),
          render: (close) => capturedRender(row, close),
          showConfirm: false,
        },
      })
    } else if (action.type === "custom") {
      dropdownItems.push({
        component: IGRPDataTableDropdownMenuNode,
        props: { labelTrigger: action.label, node: action.render(row), disabled: action.disabled?.(row) },
      })
    }
  }

  return <IGRPDataTableDropdownMenu items={dropdownItems} label={menuLabel} />
}

export { IGRPDataTableRowActionsCell }
