/*
 * IMPORTANT: this barrel must NOT carry "use client".
 *
 * A "use client" barrel is ONE client module: every server component that
 * imports anything from it registers the whole barrel as its client reference,
 * so every page shipped every component (phone input, flags, charts, tables,
 * date pickers…) — ~340 KB gzipped even on /login. It also silently broke
 * server reads of plain values (`IGRP_META_THEME_COLORS.light` was a client
 * reference stub, so `undefined`).
 *
 * The directive lives on each leaf that needs it instead (hooks, context,
 * event handlers, browser APIs, or a third-party import that lacks its own
 * directive). A leaf WITHOUT the directive is evaluated on the server when the
 * barrel is imported there, so it must be server-safe: no module-scope
 * `createContext`, no hooks, no handlers. `src/__tests__/client-boundaries.test.ts`
 * enforces both halves.
 */
/* IMPORTANT: keep exports explicit (no wildcards) and do _not_ alias them — optimizePackageImports maps each name to its leaf module by name */

/* custom components */

export { IGRPStatsCardMini, type IGRPStatsCardMiniProps } from "./components/custom/stats-card-mini.js"
export {
  IGRPStatsCardTopBorderColored,
  type IGRPStatsCardTopBorderColoredProps,
} from "./components/custom/stats-card-top-border-colored.js"
export { IGRPStatusBanner, type IGRPStatusBannerProps } from "./components/custom/status-banner.js"
export { IGRPUserAvatar, type IGRPUserAvatarProps } from "./components/custom/user-avatar.js"

/* primitives components */

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  type AccordionTriggerProps,
  type AccordionTriggerArgs,
} from "./components/primitives/accordion.js"

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./components/primitives/alert-dialog.js"

export { Alert, AlertTitle, AlertDescription, AlertAction } from "./components/primitives/alert.js"

export { AspectRatio } from "./components/primitives/aspect-ratio.js"

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
} from "./components/primitives/avatar.js"

export { Badge, badgeVariants } from "./components/primitives/badge.js"

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "./components/primitives/breadcrumb.js"

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "./components/primitives/button-group.js"

export { Button, buttonVariants } from "./components/primitives/button.js"

export { Calendar, CalendarDayButton } from "./components/primitives/calendar.js"

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "./components/primitives/card.js"

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  useCarousel,
} from "./components/primitives/carousel.js"

export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
} from "./components/primitives/chart.js"

export { Checkbox } from "./components/primitives/checkbox.js"

export { Collapsible, CollapsibleTrigger, CollapsibleContent } from "./components/primitives/collapsible.js"

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "./components/primitives/command.js"

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
} from "./components/primitives/context-menu.js"

export { Cropper, CropperDescription, CropperImage, CropperCropArea } from "./components/primitives/cropper.js"

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "./components/primitives/dialog.js"

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
} from "./components/primitives/drawer.js"

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./components/primitives/dropdown-menu.js"

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from "./components/primitives/empty.js"

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
} from "./components/primitives/field.js"

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
} from "./components/primitives/form.js"

export { HoverCard, HoverCardTrigger, HoverCardContent } from "./components/primitives/hover-card.js"

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
} from "./components/primitives/input-group.js"

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "./components/primitives/input-otp.js"

export { Input } from "./components/primitives/input.js"

export {
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
} from "./components/primitives/item.js"

export { Kbd, KbdGroup } from "./components/primitives/kbd.js"

export { Label } from "./components/primitives/label.js"

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
} from "./components/primitives/menubar.js"

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./components/primitives/native-select.js"

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
} from "./components/primitives/navigation-menu.js"

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./components/primitives/pagination.js"

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./components/primitives/popover.js"

export { Progress } from "./components/primitives/progress.js"

export { RadioGroup, RadioGroupItem } from "./components/primitives/radio-group.js"

export { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "./components/primitives/resizable.js"

export { ScrollArea, ScrollBar } from "./components/primitives/scroll-area.js"

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/primitives/select.js"

export { Separator } from "./components/primitives/separator.js"

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./components/primitives/sheet.js"

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "./components/primitives/sidebar.js"

export { Skeleton } from "./components/primitives/skeleton.js"

export { Slider } from "./components/primitives/slider.js"

export { Spinner } from "./components/primitives/spinner.js"

export {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "./components/primitives/stepper.js"

export { Switch } from "./components/primitives/switch.js"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./components/primitives/table.js"

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "./components/primitives/tabs.js"

export { Textarea } from "./components/primitives/textarea.js"

export { Toaster } from "./components/primitives/sonner.js"

export { ToggleGroup, ToggleGroupItem } from "./components/primitives/toggle-group.js"

export { Toggle, toggleVariants } from "./components/primitives/toggle.js"

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/primitives/tooltip.js"

// horizon components

export { IGRPAlert, type IGRPAlertProps } from "./components/horizon/alert.js"
export {
  IGRPAssignmentList,
  type IGRPAssignmentListProps,
  type IGRPAssignmentItem,
  type IGRPAssignmentChange,
} from "./components/horizon/assignment-list.js"
export { IGRPTreeView, type IGRPTreeViewProps, type IGRPTreeViewItem } from "./components/horizon/tree-view.js"
export { IGRPTimestamp, type IGRPTimestampProps } from "./components/horizon/timestamp.js"
export { IGRPInfoTip, type IGRPInfoTipProps } from "./components/horizon/info-tip.js"

export { IGRPAccordion, type IGRPAccordionProps, type IGRPAccordionItem } from "./components/horizon/accordion.js"

export { IGRPAlertDialog, type IGRPAlertDialogProps } from "./components/horizon/alert-dialog.js"

export { IGRPAvatar, type IGRPAvatarProps } from "./components/horizon/avatar.js"

export { IGRPBadge, type IGRPBadgeProps, igrpBadgeVariants } from "./components/horizon/badge.js"

export { IGRPBanner, type IGRPBannerProps, type IGRPBannerEnvironment } from "./components/horizon/banner.js"

export { IGRPButton, type IGRPButtonProps } from "./components/horizon/button.js"
export {
  IGRPButtonLink,
  IGRPLinkPendingIcon,
  type IGRPButtonLinkProps,
  type IGRPLinkPendingIconProps,
} from "./components/horizon/button-link.js"

export { isIconOnlySize } from "./lib/button-size.js"

export { IGRPCalendarSingle, type IGRPCalendarSingleProps } from "./components/horizon/calendar/single.js"

export { IGRPCalendarSingleTime, type IGRPCalendarSingleTimeProps } from "./components/horizon/calendar/single-time.js"

export { IGRPCalendarRange, type IGRPCalendarRangeProps } from "./components/horizon/calendar/range.js"

export { IGRPCalendarRangeTime, type IGRPCalendarRangeTimeProps } from "./components/horizon/calendar/range-time.js"

export { IGRPCalendarMultiple, type IGRPCalendarMultipleProps } from "./components/horizon/calendar/multiple.js"

export {
  IGRPCalendarMultipleTime,
  type IGRPCalendarMultipleTimeProps,
} from "./components/horizon/calendar/multiple-time.js"

export {
  IGRPCard,
  IGRPCardHeader,
  IGRPCardTitle,
  IGRPCardDescription,
  IGRPCardAction,
  IGRPCardContent,
  IGRPCardFooter,
} from "./components/horizon/card.js"

export {
  IGRPCardDetails,
  type IGRPCardDetailsProps,
  type IGRPCardDetailsItemProps,
} from "./components/horizon/card-details.js"

export { IGRPAreaChart, type IGRPAreaChartProps } from "./components/horizon/charts/area.js"

export {
  IGRPHorizontalBarChart,
  type IGRPHorizontalBarChartProps,
} from "./components/horizon/charts/bars/horizontal.js"

export { IGRPVerticalBarChart, type IGRPVerticalBarChartProps } from "./components/horizon/charts/bars/vertical.js"

export { IGRPLineChart, type LineConfig, type IGRPLineChartProps } from "./components/horizon/charts/line.js"

export { IGRPPieChart, type IGRPPieChartProps } from "./components/horizon/charts/pie.js"

export { IGRPRadarChart, type IGRPRadarChartProps } from "./components/horizon/charts/radar.js"

export { IGRPRadialBarChart, type IGRPRadialBarChartProps } from "./components/horizon/charts/radial/index.js"

export type {
  IGRPChartDataItem,
  IGRPChartSize,
  IGRPChartLegendPosition,
  IGRPTooltipIndicator,
  IGRPSeriesConfig,
  IGRPAreaConfig,
  IGRPBarConfig,
  IGRPChartFooter,
  IGRPChartProps,
  PieConfig,
  IGRPRadarConfig,
  RadialBarConfig,
} from "./components/horizon/charts/types.js"

export {
  formatChartValue,
  getChartHeight,
  getChartWidth,
  getLegendLayout,
  getLegendVerticalAlign,
  getLegendHorizontalAlign,
  hasNegativeValues,
  createChartConfig,
  IGRP_CHART_COLORS,
} from "./components/horizon/charts/lib.js"

export { IGRPChat, type IGRPChatProps, type IGRPChatMessage } from "./components/horizon/chat.js"

export {
  IGRPCommand,
  IGRPCommandDialog,
  IGRPCommandInput,
  IGRPCommandList,
  IGRPCommandEmpty,
  IGRPCommandGroup,
  IGRPCommandItem,
  IGRPCommandShortcut,
  IGRPCommandSeparator,
} from "./components/horizon/command.js"

export { IGRPContainer } from "./components/horizon/container.js"

export { IGRPCopyTo, type IGRPCopyToProps } from "./components/horizon/copy-to.js"

export { IGRPDataTable, type IGRPDataTableProps } from "./components/horizon/data-table/index.js"
export { IGRPServerDataTable, type IGRPServerDataTableProps } from "./components/horizon/data-table/server.js"
export {
  IGRPDataTableButtonAlert,
  IGRPDataTableButtonLink,
  IGRPDataTableButtonModal,
} from "./components/horizon/data-table/action-button-icon.js"
export {
  type IGRPDataTableDropdownProps,
  type IGRPDataTableActionDropdown,
  type IGRPDataTableDropdownMenuDialogProps,
  type IGRPDataTableDropdownMenuLinkProps,
  type IGRPDataTableDropdownMenuProps,
  type IGRPDataTableDropdownMenuCustomProps,
  IGRPDataTableDropdownMenuAlert,
  IGRPDataTableDropdownMenuCustom,
  IGRPDataTableDropdownMenuLink,
  IGRPDataTableDropdownMenu,
} from "./components/horizon/data-table/action-dropdown-menu.js"
export {
  IGRPDataTableCellCheckbox,
  IGRPDataTableCellSwitch,
  IGRPDataTableCellExpander,
  IGRPDataTableCellAmount,
  IGRPDataTableCellBadge,
  IGRPDataTableCellDate,
  IGRPDataTableCellLink,
  IGRPDataTableCellTooltip,
  type IGRPDataTableCellExpanderProps,
  type IGRPDataTableCellSwitchProps,
  type IGRPDataTableCellAmountProps,
  type IGRPDataTableCellBadgeProps,
  type IGRPDataTableCellDateProps,
  type IGRPDataTableCellTooltipProps,
} from "./components/horizon/data-table/cell.js"
export {
  IGRPDataTableClientFilter,
  type IGRPDataTableClientFilterListProps,
  type IGRPDataTableFilterClientProps,
} from "./components/horizon/data-table/client-filter.js"
export {
  IGRPDataTableFilterDate,
  IGRPDataTableFilterDropdown,
  IGRPDataTableFilterFaceted,
  IGRPDataTableFilterInput,
  IGRPDataTableFilterMinMax,
  IGRPDataTableFilterSelect,
} from "./components/horizon/data-table/filter.js"
export {
  IGRPDataTableHeaderSortToggle,
  IGRPDataTableHeaderSortDropdown,
  IGRPDataTableHeaderRowsSelect,
  IGRPDataTableHeaderDefault,
} from "./components/horizon/data-table/header.js"
export {
  IGRPDataTablePagination,
  IGRPDataTablePaginationNumeric,
  type IGRPDataTablePaginationProps,
} from "./components/horizon/data-table/pagination.js"
export {
  IGRPDataTableRowAction,
  type IGRPDataTableActionProps,
  type IGRPDataTableDialogProps,
  type IGRPDataTableLinkProps,
} from "./components/horizon/data-table/row-actions.js"
export {
  IGRPDataTableToggleVisibility,
  type IGRPDataTableVisibilityProps,
} from "./components/horizon/data-table/toggle-visibility.js"
export {
  IGRPDataTableTooltipContext,
  IGRPDataTableTooltipProvider,
} from "./components/horizon/data-table/tooltip-provider.js"
export {
  IGRPTooltip,
  IGRPTooltipContext,
  IGRPTooltipProvider,
  type IGRPTooltipProps,
} from "./components/horizon/tooltip.js"
export {
  IGRPDataTableDateRangeFilterFn,
  IGRPDataTableFacetedFilterFn,
  IGRPDataTableTextFilterFn,
} from "./components/horizon/data-table/lib/filters-utils.js"
export { createIGRPColumnHelper } from "./components/horizon/data-table/column-helper.js"
export type { IGRPColumnHelper, IGRPAccessorColumnDef } from "./components/horizon/data-table/column-helper.js"
export type {
  IGRPDataTableAction,
  IGRPDataTableActionLink,
  IGRPDataTableActionAlert,
  IGRPDataTableActionModal,
  IGRPDataTableActionCustom,
  IGRPDataTableColumnMeta,
  IGRPDataTableFilterDescriptor,
  IGRPDataTableFilterType,
  IGRPDataTableLayout,
  IGRPDataTablePaginationConfig,
  IGRPDataTableItemNoun,
  IGRPDataTableQuery,
  IGRPServerPaginationState,
  IGRPDataTableVirtualizeConfig,
  IGRPBulkResult,
  IGRPDataTableBulkAction,
  IGRPDataTableSelectAllMatching,
  IGRPDataTableMobile,
} from "./components/horizon/data-table/types.js"

export {
  IGRPDropdownMenu,
  IGRPDropdownMenuPortal,
  IGRPDropdownMenuTrigger,
  IGRPDropdownMenuContent,
  IGRPDropdownMenuGroup,
  IGRPDropdownMenuLabel,
  IGRPDropdownMenuItem,
  IGRPDropdownMenuCheckboxItem,
  IGRPDropdownMenuRadioGroup,
  IGRPDropdownMenuRadioItem,
  IGRPDropdownMenuSeparator,
  IGRPDropdownMenuShortcut,
  IGRPDropdownMenuSub,
  IGRPDropdownMenuSubTrigger,
  IGRPDropdownMenuSubContent,
} from "./components/horizon/dropdown-menu.js"

export { IGRPFieldDescription, type IGRPFieldDescriptionProps } from "./components/horizon/field-description.js"

export {
  type IGRPFormContextValue,
  useIGRPFormContext,
  IGRPFormContext,
} from "./components/horizon/form/form-context.js"
export { IGRPFormField, type IGRPFormFieldProps } from "./components/horizon/form/form-field.js"
export { IGRPForm, type IGRPFormProps, type IGRPFormHandle } from "./components/horizon/form/index.js"
export { convertValuesToFormData } from "./components/horizon/form/lib/utils.js"
export {
  IGRPFormList,
  type IGRPFormListProps,
  IGRPStandaloneList,
  type IGRPStandaloneListProps,
} from "./components/horizon/form/form-list.js"
export {
  IGRPRepetitiveComponent,
  type IGRPRepetitiveComponentProps,
} from "./components/horizon/repetitive-component.js"

export { IGRPIcon, type IGRPIconProps, type IGRPIconName, type LucideProps } from "./components/horizon/icon/index.js"
export { IGRPIconObject } from "./components/horizon/icon/catalog.js"
export { IGRPIconList } from "./components/horizon/icon/icon-list.js"

export { IGRPImage, type IGRPImageProps, type IGRPRatioType } from "./components/horizon/image.js"

export {
  IGRPImageCropper,
  type IGRPImageCropperProps,
  type IGRPImageCropperVariant,
} from "./components/horizon/image-cropper.js"

export {
  IGRPInfoCard,
  type IGRPInfoCardProps,
  type IGRPInfoItem,
  type IGRPInfoSection,
  type IGRPInfoCardOrientation,
  type IGRPInfoCardColumns,
} from "./components/horizon/info-card.js"

export { IGRPCheckbox, type IGRPCheckboxProps } from "./components/horizon/input/checkbox.js"
export { igrpCheckboxParentState } from "./lib/checkbox-group.js"

export { IGRPInputColor, type IGRPInputColorProps } from "./components/horizon/input/color.js"
// Directive-free, so server code gets the real functions.
export { igrpContrastRatio, igrpContrastLevel, type IGRPContrastLevel } from "./lib/contrast.js"

export {
  IGRPCombobox,
  type IGRPComboboxProps,
  type IGRPComboboxLoadError,
} from "./components/horizon/input/combobox.js"
export { IGRPMultiSelect, type IGRPMultiSelectProps } from "./components/horizon/input/multi-select.js"

// export {
//   IGRPDatePickerInputRange,
//   type IGRPDatePickerInputRangeProps
// } from './components/horizon/input/date-picker/input-range';

export {
  IGRPDatePickerInputSingle,
  type IGRPDatePickerInputSingleProps,
} from "./components/horizon/input/date-picker/input-single.js"

export {
  IGRPDatePickerMultiple,
  type IGRPDatePickerMultipleProps,
} from "./components/horizon/input/date-picker/multiple.js"

export {
  IGRPDatePickerRange,
  type IGRPDatePickerRangeProps,
  type IGRPDateRangePreset,
  type IGRPDateHoliday,
} from "./components/horizon/input/date-picker/range.js"

export { IGRPDatePicker, type IGRPDatePickerProps } from "./components/horizon/input/date-picker/date-picker.js"

export { IGRPDatePickerSingle, type IGRPDatePickerSingleProps } from "./components/horizon/input/date-picker/single.js"
export { IGRPDateField, type IGRPDateFieldProps } from "./components/horizon/input/date-field.js"

export { IGRPDateTimeInput, type IGRPDateTimeInputProps } from "./components/horizon/input/date-time.js"
export { IGRPInputFile, type IGRPInputFileProps, type IGRPFileUpload } from "./components/horizon/input/file.js"
export { IGRPInputHidden } from "./components/horizon/input/hidden.js"
export { IGRPLookupField, type IGRPLookupFieldProps } from "./components/horizon/input/lookup.js"
export { IGRPInputNumber, type IGRPInputNumberProps } from "./components/horizon/input/number.js"
export { IGRPCurrencyField, type IGRPCurrencyFieldProps } from "./components/horizon/input/currency.js"
export { IGRPInputPassword, type IGRPInputPasswordProps } from "./components/horizon/input/password.js"
export { IGRPInputPhone, type IGRPInputPhoneProps } from "./components/horizon/input/phone.js"
export { IGRPPhoneField, type IGRPPhoneFieldProps } from "./components/horizon/input/phone-field.js"
export {
  IGRPIdentifierField,
  type IGRPIdentifierFieldProps,
  type IGRPIdentifierDocument,
  type IGRPIdentifierLookup,
  type IGRPIdentifierResult,
} from "./components/horizon/input/identifier-field.js"
export {
  IGRPAddressField,
  type IGRPAddressFieldProps,
  type IGRPAddress,
  type IGRPTerritoryIsland,
  type IGRPTerritoryMunicipality,
  type IGRPTerritoryOption,
} from "./components/horizon/input/address-field.js"
export { IGRPInputSearch, type IGRPInputSearchProps } from "./components/horizon/input/search.js"
export { IGRPSelect, type IGRPSelectProps } from "./components/horizon/input/select.js"
export { IGRPSwitch, type IGRPSwitchProps } from "./components/horizon/input/switch.js"
export { IGRPInputText, type IGRPInputTextProps } from "./components/horizon/input/text.js"
export { IGRPTextarea, type IGRPTextareaProps } from "./components/horizon/input/textarea.js"
export { IGRPInputTime, type IGRPInputTimeProps } from "./components/horizon/input/time.js"
export { IGRPInputUrl, type IGRPInputUrlProps } from "./components/horizon/input/url.js"
export {
  IGRPRadioGroup,
  type IGRPRadioGroupProps,
  type IGRPRadioOption,
} from "./components/horizon/input/radio-group.js"
export { IGRPInputAddOn, type IGRPInputAddOnProps } from "./components/horizon/input/with-addons.js"

export { IGRPLabel, type IGRPLabelProps } from "./components/horizon/label.js"

export { IGRPLoadingSpinner } from "./components/horizon/loading-spinner.js"
export { IGRPMoney, type IGRPMoneyProps } from "./components/horizon/money.js"

export {
  IGRPMenuNavigationProvider,
  IGRPMenuNavigation,
  type IGRPMenuNavigationItem,
  type IGRPMenuNavigationProps,
  type IGRPMenuNavigationProviderProps,
  type IGRPMenuNavigationContextValue,
  useIGRPMenuNavigation,
} from "./components/horizon/menu-navigation.js"

export {
  IGRPMenubar,
  IGRPMenubarPortal,
  IGRPMenubarMenu,
  IGRPMenubarTrigger,
  IGRPMenubarContent,
  IGRPMenubarGroup,
  IGRPMenubarSeparator,
  IGRPMenubarLabel,
  IGRPMenubarItem,
  IGRPMenubarShortcut,
  IGRPMenubarCheckboxItem,
  IGRPMenubarRadioGroup,
  IGRPMenubarRadioItem,
  IGRPMenubarSub,
  IGRPMenubarSubTrigger,
  IGRPMenubarSubContent,
} from "./components/horizon/menubar.js"

export {
  IGRPModalDialog,
  IGRPModalDialogClose,
  IGRPModalDialogContent,
  type IGRPModalDialogContentProps,
  IGRPModalDialogDescription,
  IGRPModalDialogFooter,
  type IGRPModalDialogFooterProps,
  IGRPModalDialogHeader,
  type IGRPModalDialogHeaderProps,
  IGRPModalDialogTitle,
  IGRPModalDialogTrigger,
  igrpModalDialogContentVariants,
} from "./components/horizon/modal-dialog.js"

export {
  IGRPNotification,
  type IGRPNotificationProps,
  IGRPNotificationVariants,
} from "./components/horizon/notification.js"

export {
  IGRPEmptyState,
  type IGRPEmptyStateProps,
  type IGRPEmptyStateKind,
  IGRPLoadingState,
  type IGRPLoadingStateProps,
  IGRPInlineError,
  type IGRPInlineErrorProps,
} from "./components/horizon/feedback-states.js"

export {
  IGRPStatusBadge,
  type IGRPStatusBadgeProps,
  type IGRPStatus,
  type IGRPStatusTone,
} from "./components/horizon/status-badge.js"

export { IGRPRowActions, type IGRPRowActionsProps, type IGRPRowAction } from "./components/horizon/row-actions-menu.js"
export {
  IGRPFacetFilter,
  type IGRPFacetFilterProps,
  type IGRPFacetFilterOption,
} from "./components/horizon/facet-filter.js"
// Wave 4 of the canvas survey: fields and controls.
export { IGRPSecretField, type IGRPSecretFieldProps } from "./components/horizon/input/secret-field.js"
export { IGRPCodeField, type IGRPCodeFieldProps } from "./components/horizon/input/code-field.js"
export { IGRPIconPicker, type IGRPIconPickerProps } from "./components/horizon/input/icon-picker.js"
export {
  IGRPSegmentedControl,
  type IGRPSegmentedControlProps,
  type IGRPSegmentedControlOption,
} from "./components/horizon/segmented-control.js"
export { IGRPTag, type IGRPTagProps, IGRPCount, type IGRPCountProps } from "./components/horizon/tag.js"
export { IGRPTagInput, type IGRPTagInputProps } from "./components/horizon/input/tag-input.js"
export { IGRPBreadcrumb, type IGRPBreadcrumbProps, type IGRPBreadcrumbItem } from "./components/horizon/breadcrumb.js"
// Wave 5 of the canvas survey: processes.
export { IGRPDueIndicator, type IGRPDueIndicatorProps } from "./components/horizon/process/due-indicator.js"
export { IGRPTaskCard, type IGRPTaskCardProps, type IGRPTaskCardTask } from "./components/horizon/process/task-card.js"
export {
  IGRPTaskDecision,
  type IGRPTaskDecisionProps,
  type IGRPTaskDecisionOutcome,
} from "./components/horizon/process/task-decision.js"
export {
  IGRPProcessTimeline,
  type IGRPProcessTimelineProps,
  type IGRPProcessTimelineStep,
} from "./components/horizon/process/timeline.js"
export {
  IGRPMilestoneStepper,
  type IGRPMilestoneStepperProps,
  type IGRPMilestonePhase,
} from "./components/horizon/process/milestone-stepper.js"
export { IGRPWizard, type IGRPWizardProps, type IGRPWizardStepDef } from "./components/horizon/wizard.js"
// Wave 6 of the canvas survey, round 1.
export {
  IGRPChartCard,
  type IGRPChartCardProps,
  type IGRPChartCardTable,
} from "./components/horizon/charts/chart-card.js"
export {
  IGRPScopedPickerDialog,
  type IGRPScopedPickerDialogProps,
  IGRPAssignmentDialog,
  type IGRPAssignmentDialogProps,
} from "./components/horizon/scoped-picker.js"
export {
  IGRPEntitySwitcher,
  type IGRPEntitySwitcherProps,
  type IGRPEntity,
  IGRPBrandLockup,
  type IGRPBrandLockupProps,
} from "./components/horizon/brand.js"
export { IGRPAuthCardLayout, type IGRPAuthCardLayoutProps } from "./components/horizon/auth-card-layout.js"
// Canvas board «Iniciar sessão e código de verificação».
export {
  IGRPSignInForm,
  type IGRPSignInFormProps,
  type IGRPSignInResult,
  type IGRPSignInState,
} from "./components/horizon/sign-in-form.js"
export {
  IGRPOtpField,
  type IGRPOtpFieldProps,
  type IGRPOtpResult,
  type IGRPOtpState,
} from "./components/horizon/otp-field.js"
// Wave 6 of the canvas survey, round 2.
export {
  IGRPAuditLog,
  type IGRPAuditLogProps,
  type IGRPAuditEvent,
  IGRPChangeDiff,
  type IGRPChangeDiffProps,
  type IGRPChange,
} from "./components/horizon/audit-log.js"
export {
  IGRPWorkQueue,
  type IGRPWorkQueueProps,
  IGRPSplitView,
  type IGRPSplitViewProps,
} from "./components/horizon/work-queue.js"
export {
  IGRPCaseFile,
  IGRPCaseFileNotes,
  IGRPCaseFileDocuments,
  type IGRPCaseFileProps,
  type IGRPCaseFileNotesProps,
  type IGRPCaseFileDocumentsProps,
  type IGRPCaseFileSection,
  type IGRPCaseFileNote,
  type IGRPCaseFileDocument,
} from "./components/horizon/case-file.js"
export { IGRPReceipt, type IGRPReceiptProps, IGRPQRCode, type IGRPQRCodeProps } from "./components/horizon/receipt.js"
export { IGRPSortableList, igrpMoveItem, type IGRPSortableListProps } from "./components/horizon/sortable-list.js"

export { IGRPEntityHeader, type IGRPEntityHeaderProps } from "./components/horizon/entity-header.js"
export { IGRPInlineEdit, type IGRPInlineEditProps } from "./components/horizon/inline-edit.js"
export {
  IGRPFormDialog,
  type IGRPFormDialogProps,
  IGRPDialogFormFooter,
  type IGRPDialogFormFooterProps,
  igrpFormDialogVariants,
} from "./components/horizon/form-dialog.js"
export { IGRPUnsavedChangesBar, type IGRPUnsavedChangesBarProps } from "./components/horizon/unsaved-changes-bar.js"
export { IGRPFormSection, type IGRPFormSectionProps } from "./components/horizon/form-section.js"
export {
  IGRPSettingsCard,
  type IGRPSettingsCardProps,
  IGRPSettingsNav,
  type IGRPSettingsNavProps,
  type IGRPSettingsNavSection,
} from "./components/horizon/settings.js"
export { IGRPResponsivePanel, type IGRPResponsivePanelProps } from "./components/horizon/responsive-panel.js"
export {
  IGRPActivityFeed,
  type IGRPActivityFeedProps,
  type IGRPActivityFeedItem,
} from "./components/horizon/activity-feed.js"
export {
  IGRPListPage,
  type IGRPListPageProps,
  IGRPDetailPage,
  type IGRPDetailPageProps,
  type IGRPDetailPageTab,
  IGRPFormPage,
  type IGRPFormPageProps,
  IGRPSettingsPage,
  type IGRPSettingsPageProps,
  IGRPDashboardPage,
  type IGRPDashboardPageProps,
} from "./components/horizon/page-templates.js"

export {
  IGRPListToolbar,
  type IGRPListToolbarProps,
  IGRPListToolbarSearch,
  type IGRPListToolbarSearchProps,
  IGRPListToolbarSelect,
  type IGRPListToolbarSelectProps,
  type IGRPListToolbarSelectOption,
} from "./components/horizon/list-toolbar.js"

export {
  IGRPMetricGrid,
  IGRPMetricCard,
  type IGRPMetricCardProps,
  IGRPAttentionCard,
  type IGRPAttentionCardProps,
  type IGRPAttentionItem,
  IGRPShortcutsCard,
  type IGRPShortcutsCardProps,
  type IGRPShortcut,
  type IGRPDashboardAction,
} from "./components/horizon/dashboard.js"

export { IGRPPageFooter, type IGRPPageFooterProps } from "./components/horizon/page-footer.js"
export { IGRPPageHeader, type IGRPPageHeaderProps } from "./components/horizon/page-header/index.js"
export {
  IGRPPageHeaderBackButton,
  type IGRPPageHeaderBackButtonProps,
} from "./components/horizon/page-header/back-button.js"

export { IGRPPdfViewer, type IGRPPdfViewerProps, type IGRPDocumentItem } from "./components/horizon/pdf-viewer.js"

export {
  IGRPStepperProcess,
  type IGRPStepperProcessProps,
  type IGRPStepProcessProps,
} from "./components/horizon/process/stepper.js"

export { IGRPMultiStepForm, type IGRPMultiStepFormProps } from "./components/horizon/multi-step-form/index.js"
export {
  useIGRPMultiStepForm,
  type IGRPWizardStep,
  type IGRPGoToStepOptions,
  type IGRPMultiStepFormContextValue,
} from "./components/horizon/multi-step-form/context.js"
export {
  IGRPMultiStepFormHeader,
  type IGRPMultiStepFormHeaderProps,
} from "./components/horizon/multi-step-form/header.js"
export { IGRPMultiStepFormSteps, type IGRPMultiStepFormStepsProps } from "./components/horizon/multi-step-form/steps.js"
export {
  IGRPMultiStepFormFooter,
  IGRPMultiStepFormPrevious,
  IGRPMultiStepFormNext,
  IGRPMultiStepFormSubmit,
} from "./components/horizon/multi-step-form/footer.js"

export { IGRPSeparator } from "./components/horizon/separator.js"

export {
  IGRPSidebarProvider,
  IGRPSidebar,
  IGRPSidebarTrigger,
  IGRPSidebarRail,
  IGRPSidebarInset,
  IGRPSidebarInput,
  IGRPSidebarHeader,
  IGRPSidebarFooter,
  IGRPSidebarSeparator,
  IGRPSidebarContent,
  IGRPSidebarGroup,
  IGRPSidebarGroupLabel,
  IGRPSidebarGroupAction,
  IGRPSidebarGroupContent,
  IGRPSidebarMenu,
  IGRPSidebarMenuItem,
  IGRPSidebarMenuButton,
  IGRPSidebarMenuAction,
  IGRPSidebarMenuBadge,
  IGRPSidebarMenuSkeleton,
  IGRPSidebarMenuSub,
  IGRPSidebarMenuSubItem,
  IGRPSidebarMenuSubButton,
  useIGRPSidebar,
} from "./components/horizon/sidebar.js"

export {
  IGRPStatsCard,
  type IGRPStatsCardProps,
  type IGRPStatsCardIconAppearance,
  type IGRPStatsCardIconShape,
  igrpStatsCardVariants,
  igrpStatsCardTitleVariants,
  igrpStatsCardValueVariants,
  igrpStstaCardIconVariants,
} from "./components/horizon/stats-card.js"
export { IGRPTable, type IGRPTableProps } from "./components/horizon/table.js"
export { IGRPTabs, type IGRPTabsProps, type IGRPTabItem } from "./components/horizon/tabs.js"
export {
  type IGRPPromiseToastProps,
  type PlainToastProps,
  useIGRPToast,
  IGRPToaster,
} from "./components/horizon/toaster.js"

export { IGRPHeadline, type IGRPHeadlineProps, igrpHeadlineVariants } from "./components/horizon/typography/headline.js"

export { IGRPLink, IGRPLinkVariants, type IGRPLinkProps } from "./components/horizon/typography/link.js"

export {
  IGRPTextList,
  type IGRPTextListProps,
  type IGRPTextListType,
  type IGRPTextListItem,
  igrpTextlistVariants,
  igrpTextlistItemVariants,
  igrpCreateListItem,
  igrpListItems,
} from "./components/horizon/typography/list.js"

export { IGRPText, type IGRPTextProps, igrpTextVariants } from "./components/horizon/typography/text.js"

export {
  IGRPVideoEmbed,
  type IGRPVideoEmbedProps,
  type IGRPVideoEmbedAllowFeature,
} from "./components/horizon/video-embed.js"

// types

export type {
  IGRPPlacementProps,
  IGRPBaseAttributes,
  IGRPInputProps,
  IGRPDisabledReasonProps,
  IGRPOptionsProps,
  IGRPCalendarProps,
  IGRPCalendarTimeProps,
  IGRPDatePickerBaseProps,
  IGRPSize,
  IGRPRoundSize,
} from "./types.js"

// hooks

export { useIGRPMetaColor } from "./hooks/use-meta-color.js"
export { IGRP_META_THEME_COLORS } from "./lib/meta-theme-colors.js"
export { useIsMobile } from "./hooks/use-mobile.js"
export { useIGRPLeaveGuard, type IGRPLeaveGuard, type IGRPLeaveGuardOptions } from "./hooks/use-leave-guard.js"

// libs

export { formatDateToString, getDisabledDays, isValidDate, parseStringToDate } from "./lib/calendar-utils.js"
export { getDateFormatMaxLength, getDateFormatParts, maskDateInput, parseDateInput } from "./lib/date-input-format.js"
export {
  IGRPColors,
  type IGRPColorType,
  type IGRPColorRole,
  type IGRPColorVariants,
  IGRPColorObjectVariants,
  IGRPColorObjectRole,
  igrpColorText,
} from "./lib/colors.js"
export {
  igrpAlertIconMappings,
  igrpGetInitials,
  igrpToPascalCase,
  igrpIsExternalUrl,
  igrpNormalizeUrl,
  parseLocalDate,
  igrpIsDateOnly,
} from "./lib/utilities.js"
export { cn } from "cn"
export { colorToOklch, detectFormat, formatToHex, type ColorFormat } from "./lib/color-utils.js"

// i18n

export {
  IGRPI18nProvider,
  useIGRPi18n,
  useIGRPLocale,
  useIGRPTimeZone,
  igrpFormatMessage,
  igrpMergeI18nStrings,
  igrpDateFnsLocale,
  IGRP_DEFAULT_LOCALE,
  IGRP_I18N_DEFAULTS_PT,
  IGRP_I18N_DEFAULTS_EN,
  IGRP_I18N_DEFAULTS_FR,
  IGRP_I18N_DEFAULTS_PT_PT,
  type IGRPI18nStrings,
  type IGRPI18nStringsOverride,
} from "./i18n/index.js"

// external dependencies

// TanStack Table v9 types with the IGRPDataTable feature set filled in, so they keep the
// v8 generics (`ColumnDef<Row>`, `Row<Row>`). See components/horizon/data-table/tanstack.ts.
export type {
  Column,
  ColumnDef,
  ColumnFiltersState,
  ColumnVisibilityState,
  ExpandedState,
  FilterFn,
  IGRPDataTableFeatures,
  PaginationState,
  OnChangeFn,
  Row,
  RowSelectionState,
  SortingState,
  VisibilityState,
} from "./components/horizon/data-table/tanstack.js"

export type { DateRange } from "react-day-picker"
