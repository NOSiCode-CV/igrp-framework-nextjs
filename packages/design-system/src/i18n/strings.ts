/**
 * String catalog for IGRP design-system components. Keep keys grouped by component
 * surface so the override surface is discoverable from a single type.
 *
 * To add a string: add the key here, give it a value in `IGRP_I18N_DEFAULTS_PT`,
 * `strings.en.ts` and `strings.fr.ts` (the parity test fails until all three have
 * it), and call `useIGRPi18n()` from the consuming component. Never hardcode a
 * user-visible string directly in a component.
 */
export interface IGRPI18nStrings {
  dataTable: {
    /** aria-label of the row expander while collapsed. */
    expandRow: string
    /** aria-label of the row expander while expanded. */
    collapseRow: string
    /** Button label for clearing all filters. */
    clearFilters: string
    /** Empty-state message shown when no rows match. */
    notFound: string
    /** aria-label for a single column filter trigger. */
    filterLabel: string
    /** aria-label for the per-column clear-filter button. */
    clearFilter: string
    /** Tooltip on the sortable column header button. */
    sortLabel: string
    /** aria-label for the ascending-sort menu item. */
    sortAscending: string
    /** Visible text of the ascending-sort menu item. */
    sortAscendingShort: string
    /** aria-label for the descending-sort menu item. */
    sortDescending: string
    /** Visible text of the descending-sort menu item. */
    sortDescendingShort: string
    /** aria-label for the select-all-rows checkbox. */
    selectAll: string
    /** aria-label for a row-selection checkbox. */
    selectRow: string
    /** aria-label for a row-selection switch. */
    toggleRow: string
    /** aria-label for a row's selection checkbox or switch when the row has a label (`{name}`). */
    selectRowFor: string
    /** aria-label for the per-row actions trigger. */
    openActions: string
    /** Name of the per-row actions trigger, and title of its bottom sheet, when the row has a label (`{name}`). */
    actionsFor: string
    /** Screen-reader name of the row-actions column header. */
    actionsColumn: string
    /** Label for the column-visibility menu. */
    toggleColumns: string
    /** Label for the column-visibility trigger button. */
    view: string
    /** aria-label for the first-page button. */
    firstPage: string
    /** aria-label for the previous-page button. */
    previousPage: string
    /** aria-label for the next-page button. */
    nextPage: string
    /** Visible text of the numeric pagination's previous and next buttons. */
    previous: string
    next: string
    /** aria-label for the last-page button. */
    lastPage: string
    /** aria-label for the rows-per-page selector. */
    resultsPerPage: string
    /** Placeholder for the rows-per-page selector. */
    resultsPerPagePlaceholder: string
    /** Suffix appended to a page-size option. */
    perPageSuffix: string
    /** Placeholder for the date-range filter trigger. */
    filterDatePlaceholder: string
    /** Placeholder for the faceted and select filter triggers. */
    filterSelectPlaceholder: string
    /** Placeholder for the text filter input. */
    filterSearchPlaceholder: string
    /** Empty-state message inside a faceted filter's option list. */
    filterNoResults: string
    /** Label of the page-size selector in the paginations. */
    rowsPerPage: string
    /** Word between the visible range and the total, as in "1-50 de 200". */
    rangeOf: string
    /** Numeric pagination summary; tokens: {page}, {total}. */
    pageOf: string
    /** aria-label of a numeric page button; token: {page}. */
    goToPage: string
    /** Text of the not-available row sub-component. */
    notAvailable: string
    /** aria-label of the range filter minimum input; token: {label}. */
    /** Placeholder of the min input in a min/max filter. */
    minPlaceholder: string
    /** Placeholder of the max input in a min/max filter. */
    maxPlaceholder: string
    minLabel: string
    /** aria-label of the range filter maximum input; token: {label}. */
    maxLabel: string
  }
  inputPhone: {
    /** Default placeholder for the phone input. */
    placeholder: string
    /** Native-select default option label. */
    selectCountry: string
    /** aria-label for the country selector. */
    countrySelectorLabel: string
    /** aria-label for the country selector once a country is chosen. Placeholders: `{country}`, `{code}` (digits only). */
    countrySelectorValue: string
    /** Placeholder and accessible name of the search box in the country list. */
    searchCountry: string
  }
  inputPassword: {
    /** aria-label for the toggle when the password is hidden. */
    showPasswordLabel: string
    /** aria-label for the toggle when the password is visible. */
    hidePasswordLabel: string
  }
  inputNumber: {
    /** @deprecated Unused: IGRPInputNumber no longer renders stepper buttons. */
    incrementLabel: string
    /** @deprecated Unused: IGRPInputNumber no longer renders stepper buttons. */
    decrementLabel: string
    /** Message shown when input doesn't parse as a valid number. */
    invalidValueMessage: string
  }
  inputColor: {
    /** aria-label for the native colour swatch/picker when no visible label is set. */
    pickerLabel: string
    /** aria-label prefix for the colour value text field (the active format is appended). */
    valueLabel: string
    /** aria-label for the colour format selector trigger. */
    formatSelectorLabel: string
    /** Message shown when the typed colour string can't be parsed. */
    invalidValueMessage: string
    /** «Contraste {ratio}:1. Legível.» */
    contrastPass: string
    contrastWarn: string
    contrastFail: string
    /** Text of the sample button. */
    contrastSample: string
  }
  button: {
    /** Text shown in place of the label while a button is loading. */
    loadingText: string
  }
  calendar: {
    /** Day button of today: «Hoje, {date}». */
    dayToday: string
    /** Day button that is selected: «{date}, selecionado». */
    daySelected: string
    nextMonth: string
    previousMonth: string
    monthDropdown: string
    yearDropdown: string
    /** «Semana {week}». */
    weekNumber: string
    weekNumberHeader: string
  }
  datePicker: {
    /** aria-label for the button that clears the selected date. */
    clear: string
    /** Accessible name for the button that opens the calendar popover. */
    open: string
    /** Placeholder shown by a date picker with no value and no `placeholder` prop. */
    placeholder: string
    /** Default label of the start time field. */
    startDate: string
    /** Default label of the end time field. */
    endDate: string
    /** Range footer: confirms the period. */
    apply: string
    cancel: string
    /** Name of the preset list. */
    presets: string
    presetToday: string
    presetLast7: string
    presetLast30: string
    presetThisMonth: string
    presetLastMonth: string
    /** Accessible text of a holiday. */
    holiday: string
    /** «{count} dias úteis». */
    businessDays: string
    businessDaysOne: string
  }
  inputSelect: {
    /** Trigger text shown with no value and no `placeholder` prop. */
    placeholder: string
    /** Placeholder for the in-dropdown search box. */
    searchPlaceholder: string
    /** aria-label for the in-dropdown search box. */
    searchLabel: string
    /** aria-label for the button that clears the search box. */
    clearSearch: string
  }
  inputUrl: {
    /** aria-label for the protocol selector. */
    protocolLabel: string
  }
  combobox: {
    /** Trigger text shown with no value and no `placeholder` prop. */
    placeholder: string
    /** Empty-state message when no option matches. */
    notFound: string
    /** Placeholder for the combobox search box. */
    searchPlaceholder: string
    /** Group heading for options without a `group`, when `showGroup` is on. */
    otherGroup: string
    loading: string
    loadError: string
    retry: string
    /** No option matches the search. */
    noResultsFor: string
  }
  commandDialog: {
    /** Screen-reader title of `CommandDialog` without a `title` prop. */
    title: string
    /** Screen-reader description of `CommandDialog` without a `description` prop. */
    description: string
  }
  multiSelect: {
    /** Trigger text while the selection is empty. */
    placeholder: string
    /** Placeholder for the search box. */
    searchPlaceholder: string
    /** Empty-state message when no option matches the search. */
    notFound: string
    /** Trigger text for a selection of two or more. `{count}` is replaced with its size. */
    selectedCount: string
    /** Footer tally. `{count}` and `{total}` are replaced with the selection and option counts. */
    tally: string
    /** Appended to the tally when a cap is set. `{max}` is replaced with the cap. */
    tallyMax: string
    /** Bulk action that selects every enabled option. */
    selectAll: string
    /** Bulk action that empties the selection. */
    clear: string
    /** Accessible name of a chip's remove button. `{label}` is replaced with the option label. */
    removeChip: string
  }
  radioGroup: {
    /** Shown instead of the options when a radio group has none. */
    empty: string
  }
  switch: {
    /** Status line while an `onSave` switch is saving. */
    saving: string
    /** Status line after an `onSave` switch saved. */
    saved: string
    /** Row error when the save failed without an Error message. */
    saveFailed: string
  }
  alertDialog: {
    /** Default confirm-button label. */
    action: string
    /** Default cancel-button label. */
    cancel: string
    /** Alert inside the dialog when the action's Promise rejects. */
    error: string
  }
  banner: {
    /** Accessible name of the cookie banner region. */
    cookieLabel: string
    /** aria-label for the dismiss button. */
    dismiss: string
    /** Default learn-more link label. */
    learnMore: string
    /** Default accept-button label. */
    accept: string
    /** Default decline-button label. */
    decline: string
    /** Environment badge. */
    environmentTest: string
    environmentTestText: string
    environmentStaging: string
    environmentStagingText: string
    environmentTraining: string
    environmentTrainingText: string
    /** Accessible name of the environment banner. */
    environmentRegion: string
  }
  notification: {
    /** aria-label for the close button. */
    close: string
  }
  modalDialog: {
    /** Screen-reader label for the close button. */
    close: string
    /** Screen-reader description when the dialog has no title. */
    contentDescription: string
  }
  avatar: {
    /** aria-label for the decorative status indicator. */
    iconIndicator: string
    /** Fallback alt text of the user avatar image. */
    currentUser: string
    /** aria-label of the status dot; token: {status}. */
    status: string
  }
  chat: {
    /** Heading text above the transcript (`labelDescription` default). */
    description: string
    /** Sender name shown on the user's own messages. */
    you: string
    /** Placeholder for the message composer. */
    messagePlaceholder: string
    /** aria-label for the send button. */
    sendMessage: string
    /** System message shown in the transcript when a request to the endpoint fails. */
    errorMessage: string
    /** Alt text of an image sent in the transcript. */
    sentContent: string
    /** Screen-reader sender name of a reply with no `sender`. */
    assistant: string
    /** aria-label for the message composer. */
    messageLabel: string
  }
  imageCropper: {
    /** aria-label for the zoom slider. */
    zoomSlider: string
    /** Default crop-button label. */
    crop: string
    /** Alt text of the cropped preview image. */
    croppedResult: string
    /** Placeholder shown before a crop exists. */
    previewPlaceholder: string
  }
  stepper: {
    /** aria-label for the steps navigation region. */
    processSteps: string
    /** aria-label for the scroll-to-previous-steps button. */
    scrollPrevious: string
    /** aria-label for the scroll-to-next-steps button. */
    scrollNext: string
    /** Default text of the visually hidden step title. */
    step: string
    /** Visually hidden state appended to a completed step. */
    completed: string
    /** Visually hidden before each step: «Etapa {step} de {total}». */
    stepOf: string
    /** Appended to a completed step (an «etapa» is feminine). */
    stepDone: string
    /** Compact view: «a seguir: {title}». */
    nextStep: string
    /** Marker of a step with errors. */
    stepErrors: string
    stepErrorsOne: string
  }
  accordion: {
    /** Default empty-state text of an accordion item. */
    empty: string
  }
  tabs: {
    /** aria-label for the scroll-tabs-left button. */
    scrollLeft: string
    /** aria-label for the scroll-tabs-right button. */
    scrollRight: string
  }
  pageHeader: {
    /** aria-label for the back button. */
    back: string
  }
  pdfViewer: {
    /** Default label of the modal's close button. */
    close: string
    /** Default label of the open-in-new-tab button. */
    openInNewTab: string
    /** Message shown when the document fails to load. */
    loadError: string
    /** Message shown when no file is supplied. */
    notFound: string
    /** Title of the embedded PDF frame; token: {name}. */
    viewerTitle: string
    /** aria-label of the embedded PDF frame; token: {name}. */
    viewerLabel: string
  }
  loadingSpinner: {
    /** Default accessible label. */
    label: string
  }
  menuNavigation: {
    /** Default heading of the section nav. */
    title: string
  }
  toast: {
    /**
     * @deprecated No longer used: a toast without `title` shows its description, not a generic title.
     * Kept so apps that override it still type-check.
     */
    title: string
    /** Promise toast: pending message. */
    loading: string
    /** Promise toast: success message when the result isn't a string. */
    success: string
    /** Promise toast: error message. The rejection's own message is never shown. Also an error toast with no text. */
    error: string
    /** A warning toast with neither title nor description. */
    warning: string
    /** An info or default toast with neither title nor description. */
    info: string
    /** Accessible name of each toast's close button. */
    close: string
    /** Accessible name of the toast region (sonner appends the shortcut). */
    region: string
    /** Repeat counter: «{count}×». */
    repeated: string
  }
  videoEmbed: {
    /** Shown when `src` is not a valid URL. */
    invalidUrl: string
  }
  table: {
    /** Screen-reader header of the actions column. */
    actions: string
  }
  form: {
    /** Toast title shown when an onSubmit handler throws (when showToastOnError). */
    submissionErrorTitle: string
    /** Global error when onSubmit throws. The thrown message is never shown; set your own with `setGlobalError` in `onError`. */
    submissionErrorFallback: string
    /** Visually hidden text after a required field's asterisk. */
    required: string
    /** Title of the error summary shown on submit, with one field to fix. */
    errorSummaryOne: string
    /** Title of the error summary shown on submit. `{count}` is replaced with the number of fields to fix. */
    errorSummaryOther: string
    /** One link of the error summary: the field's label and its error. */
    errorSummaryItem: string
    /** Default loading text of a form's submit button. */
    saving: string
  }
  multiStepForm: {
    /** Wizard "previous step" button label. */
    previous: string
    /** Wizard "next step" button label. */
    next: string
    /** Wizard "submit" button label (last step). */
    submit: string
  }
  money: {
    /** What a screen reader says for an amount in escudos. `{amount}` is the amount with a decimal comma (12.500,50), since the cifrão reads as "dollar". */
    accessible: string
    /** The amount in euros, at the fixed rate, shown for information. `{amount}` is the formatted amount in euros. */
    euros: string
  }
  currencyField: {
    /** Visually hidden end of the label of a field of escudos, so its name says the currency. */
    unit: string
    /** Error when the text in a field of escudos is not an amount. */
    invalid: string
    /** Currency code shown inside a field of escudos, hidden from screen readers (the name says "escudos"). */
    code: string
    /** Error when an amount is above the field's maximum. `{max}` is the maximum, formatted (500.000$00). */
    max: string
    /** Help under the field with `showEuro`: `{amount}` is the amount in euros, formatted; `{rate}` is the fixed rate (110,265). */
    euros: string
  }
  dateTime: {
    /** Placeholder of the date and time field; matches its mask (`dd/mm/aaaa, hh:mm`). */
    placeholder: string
  }
  dateField: {
    /** Placeholder of a date field: the format to type. */
    placeholder: string
    /** Accessible name of the button that opens the calendar of a date field with a date. `{date}` is the date in full. */
    pick: string
    /** Accessible name of the button that opens the calendar of an empty date field. */
    pickEmpty: string
    /** Error when the typed text is not a whole date. */
    format: string
    /** Error when the typed month does not exist. */
    month: string
    /** Error when the typed year has fewer than 4 significant digits (before 1000). */
    year: string
    /** Error when the typed day does not exist in its month. `{month}` is the month name and `{days}` its number of days. */
    daysInMonth: string
    /** Error when the date is before the first allowed one. `{date}` is that date (dd/mm/aaaa). */
    min: string
    /** Error when the date is after the last allowed one. `{date}` is that date (dd/mm/aaaa). */
    max: string
  }
  phoneField: {
    /** Error when a Cabo Verde number does not have its 7 digits. */
    invalidCv: string
    /** Error when a phone number is not valid for its country. */
    invalid: string
  }
  fileUpload: {
    /** A file's type and size under its name. `{type}` is the extension (PDF) and `{size}` the formatted size. */
    meta: string
    /** Upload progress, shown and in `aria-valuetext`. `{percent}` is the percentage and `{time}` the time left. */
    progress: string
    /** Upload progress before the time left is known. `{percent}` is the percentage. */
    progressNoTime: string
    /** Time left, in seconds. `{n}` is the number. */
    seconds: string
    /** Time left, in minutes. `{n}` is the number. */
    minutes: string
    /** Status of a file once it is sent. */
    uploaded: string
    /** Error of a file whose upload failed. */
    failed: string
    /** Upload error that says where it stopped: «Falhou a {percent} %. O ficheiro continua aqui.» */
    failedAt: string
    /** Button that sends a failed file again. */
    retry: string
    /** Accessible name of the retry button. `{name}` is the file name. */
    retryFile: string
    /** Button that continues a chunked upload where it stopped. */
    resume: string
    /** Accessible name of the resume button. `{name}` is the file name. */
    resumeFile: string
    /** A rejected file that is too large. `{size}` is its size and `{max}` the limit, both formatted. */
    tooLarge: string
    /** A rejected file of a type not accepted. `{type}` is its type (PNG) and `{types}` the accepted ones. */
    wrongType: string
    /** A file rejected because the zone already holds the most files. `{n}` is the limit. */
    tooMany: string
    /** A file rejected for any other reason. */
    rejected: string
    /** Field error when the form is submitted while files are still uploading. */
    busy: string
    /** Button that opens the file picker on a narrow screen, where there is no drop zone. */
    chooseFile: string
  }
  identifierField: {
    /** Button that looks the number up in the registry. */
    search: string
    /** Status while the registry is being searched. */
    searching: string
    /** Help while the number is short of its minimum. `{n}` is how many digits are missing. */
    missingDigits: string
    /** Help when one digit is missing. */
    missingDigit: string
    /** Help while a document number with letters is short of its minimum. `{n}` is how many characters are missing. */
    missingChars: string
    /** Help when one character is missing. */
    missingChar: string
    /** Title of the data the registry confirmed. */
    found: string
    /** Status when the registry did not answer. */
    unverified: string
    /** What to do when the registry did not answer. */
    unverifiedHint: string
    /** Error when the registry has no document with this number. */
    notFound: string
    /** Error when the search failed. */
    failed: string
  }
  addressField: {
    /** Label of the island level. */
    island: string
    /** Label of the municipality (concelho) level. */
    municipality: string
    /** Label of the parish (freguesia) level. */
    parish: string
    /** First, empty option of each level. */
    choose: string
    /** Why the municipality is disabled. */
    needIsland: string
    /** Why the parish is disabled. */
    needMunicipality: string
    /** Says the municipality was chosen on its own. `{island}` is the island. */
    onlyMunicipality: string
    /** Says the parish was chosen on its own. `{municipality}` is the municipality. */
    onlyParish: string
    /** Checkbox that switches to an address outside Cabo Verde. */
    abroad: string
    /** Label of the country of an address abroad. */
    country: string
    /** Label of the city of an address abroad. */
    city: string
    /** Label of the free address of an address abroad. */
    address: string
  }
  assignmentList: {
    /** Accessible name of the search box. `{label}` is the list's label. */
    searchLabel: string
    /** How many are on. `{count}` and `{total}` are numbers. */
    count: string
    /** Status while the list loads. */
    loading: string
    /** The list has nothing to assign yet. */
    noItems: string
    /** The search found nothing. `{query}` is what was typed. */
    noResults: string
    /** One change waiting for Save. */
    pendingOne: string
    /** Changes waiting for Save. `{n}` is how many. */
    pendingOther: string
    /** Label of the optional reason that goes into the audit log. */
    reason: string
    /** Help under the reason. */
    reasonHint: string
    /** Save button of the batch mode. */
    save: string
    /** Status while the changes are saved. */
    saving: string
    /** Why Save does nothing: there are no changes. */
    nothingToSave: string
    /** Title of the toast after saving. */
    saved: string
    /** Toast summary: one turned on. */
    activatedOne: string
    /** Toast summary: several turned on. `{n}` is how many. */
    activatedOther: string
    /** Toast summary: one turned off. */
    deactivatedOne: string
    /** Toast summary: several turned off. `{n}` is how many. */
    deactivatedOther: string
    /** Error when saving failed. */
    saveFailed: string
  }
  formList: {
    /** Add-item button label. */
    addItem: string
    /**
     * Accessible name of an item's remove button. `{index}` is replaced with the
     * item's 1-based position.
     */
    removeItem: string
    /** Name of a row with no `computeLabel` text, in the removal announcement. `{index}` is its 1-based position. */
    item: string
    /** Announced after a row is removed. `{label}` is the row's `computeLabel` text. */
    removed: string
    /** Default title of the `removeBehavior="confirm"` dialog. `{label}` is the row's `computeLabel` text. */
    removeDialogTitle: string
    /** Default description of the `removeBehavior="confirm"` dialog: the form is not saved yet. */
    removeDialogDescription: string
    /** Default confirm label of the `removeBehavior="confirm"` dialog. */
    removeDialogConfirm: string
  }
  inputFile: {
    /** Accessible name of a file's upload progress bar. `{name}` is the file name. */
    uploadProgress: string
    /** Drop-zone prompt. */
    dropzoneLabel: string
    /** Prefix for the list of accepted file types. */
    dropzoneHint: string
    /**
     * Accessible name of a file's remove button. `{name}` is replaced with the
     * file name, so each button in the list gets a distinct name.
     */
    removeFile: string
    /** Remove-all-files button label. */
    removeAllFiles: string
    /** Drop-zone label while a valid drag is over it. */
    dragActive: string
    /** Drop-zone label while a drag contains files that would be rejected. */
    dragReject: string
    /** Prefix for the max-file-size constraint. */
    maxSize: string
    /** Prefix for the max-file-count constraint. */
    maxFiles: string
    /** Title of the rejected-files alert. */
    rejectedTitle: string
    /** Accessible name of the X that cancels a file's upload while it runs. `{name}` is the file name. */
    cancelUpload: string
  }
  copyTo: {
    /** Message shown when there is nothing to copy. */
    nothingToCopy: string
    /** Message shown on a successful copy. */
    copied: string
    /** Message shown when copying fails. */
    copyFailed: string
    /** Tooltip text before copying. */
    clickToCopy: string
  }
  richText: {
    /** Accessible name of the editor when no `label` is passed. */
    editorLabel: string
    /** Editor placeholder while the body is empty. */
    placeholder: string
    /** Hint above the template-variable chips. */
    variablesHint: string
    /** View: expand a body clipped by `maxHeight`. */
    showMore: string
    /** View: collapse an expanded body back to `maxHeight`. */
    showLess: string
    /** Accessible name of the formatting toolbar. */
    toolbar: string
    undo: string
    redo: string
    bold: string
    italic: string
    underline: string
    strike: string
    highlight: string
    subscript: string
    superscript: string
    clearFormatting: string
    /** `{level}` is replaced with 1–3. */
    heading: string
    bulletList: string
    orderedList: string
    blockquote: string
    indent: string
    outdent: string
    horizontalRule: string
    alignLeft: string
    alignCenter: string
    alignRight: string
    alignJustify: string
    /** Link control tooltip and popover title. */
    link: string
    linkUrl: string
    linkApply: string
    /** Shown under the URL when the editor refuses it (e.g. a `javascript:` link). */
    linkInvalid: string
    linkRemove: string
    table: string
    tableInsert: string
    tableColumnBefore: string
    tableColumnAfter: string
    tableDeleteColumn: string
    tableRowBefore: string
    tableRowAfter: string
    tableDeleteRow: string
    tableMergeOrSplit: string
    tableDelete: string
    specialCharacter: string
    textColor: string
    fontSize: string
    /** Resets colour or font size to the document default. */
    defaultFormat: string
    colorBlack: string
    colorGray: string
    colorRed: string
    colorOrange: string
    colorGreen: string
    colorBlue: string
    colorPurple: string
  }
  dialog: {
    /** Screen-reader label for the close button. */
    close: string
  }
  sheet: {
    /** Screen-reader label for the close button. */
    close: string
  }
  sidebar: {
    /** Accessible name for the sidebar toggle. */
    toggle: string
    /** Screen-reader title of the mobile sidebar sheet. */
    title: string
    /** Screen-reader description of the mobile sidebar sheet. */
    description: string
  }
  carousel: {
    /** aria-label of the carousel region. */
    label: string
    /** Label for the previous control. */
    previous: string
    /** Label for the next control. */
    next: string
  }
  pagination: {
    /** aria-label of the pagination nav. */
    label: string
    /** Screen-reader text of the pagination ellipsis. */
    morePages: string
    /** Label for the previous control. */
    previous: string
    /** Label for the next control. */
    next: string
    /** aria-label for the previous-page link. */
    goToPrevious: string
    /** aria-label for the next-page link. */
    goToNext: string
  }
  breadcrumb: {
    /** Accessible name of the breadcrumb `<nav>`. */
    label: string
    /** Screen-reader text of the breadcrumb ellipsis. */
    more: string
  }
  inputAddons: {
    /** aria-label for the addon select with no `optionLabel`. */
    selectOption: string
  }
  inputSearch: {
    /** aria-label for the submit button with no `submitButtonLabel`. */
    submit: string
  }
  lookupField: {
    /** aria-label of the clear button. */
    clear: string
    /** aria-label of the label's info tooltip trigger. */
    moreInfo: string
  }
  infoTip: {
    /** Name of the «i» button (`{label}`: the label it explains). */
    moreInfoAbout: string
  }
  textarea: {
    /** Screen-reader-only prefix of the textarea counter. */
    counterUsed: string
    /** Screen-reader-only word between the count and the limit. */
    counterOf: string
    /** Announced once when the text passes 80% of the limit. `{max}` is the limit. */
    counterNear: string
    /** Announced once when the text reaches the limit. `{max}` is the limit. */
    counterLimit: string
  }
  /** Canvas DS v3 (wave 1): states, confirmations, status and list toolbar. */
  loadingState: {
    /** Shown after `slowAfterMs`. */
    slow: string
    cancel: string
  }
  inlineError: {
    retry: string
    /** While the retry runs. */
    retrying: string
    details: string
    /** «ref. {ref}». */
    reference: string
  }
  confirmDialog: {
    /** Label of the typed-confirmation field: «Escreva {text} para confirmar». */
    typeToConfirm: string
    /** Shown after leaving the field, or on confirm, when the text does not match. */
    mismatch: string
    copy: string
    copied: string
    reason: string
    reasonOptional: string
    reasonRequired: string
  }
  /** Platform-wide entity states for `IGRPStatusBadge`; `…F` is the feminine form, when the word agrees in gender. */
  status: {
    active: string
    activeF: string
    inactive: string
    inactiveF: string
    pending: string
    expired: string
    expiredF: string
    deleted: string
    deletedF: string
    suspended: string
    suspendedF: string
    review: string
    error: string
    success: string
    successF: string
    warning: string
    unknown: string
  }
  listToolbar: {
    filters: string
    /** «Filtros ({count})». */
    filtersCount: string
    clear: string
    clearShort: string
    /** «{count} {noun}», all shown. */
    result: string
    /** «{count} de {total} {noun}». */
    resultOf: string
    /** Drawer footer: «Mostrar {count} {noun}». */
    show: string
  }
  /** Canvas DS v3 (wave 2): pages and panels. */
  entityHeader: {
    copy: string
    copied: string
    moreActions: string
  }
  inlineEdit: {
    /** Pencil button: «Editar {label}». */
    edit: string
    save: string
    cancel: string
  }
  tabsNav: {
    /** Overflow menu of `as="nav"`. */
    more: string
    /** «A carregar {section}…». */
    loadingSection: string
  }
  formDialog: {
    leaveTitle: string
    leaveDescription: string
    leaveConfirm: string
    keepEditing: string
    unsaved: string
    cancel: string
    createAnother: string
  }
  formSection: {
    errorsOne: string
    /** «{count} erros». */
    errorsOther: string
    optional: string
  }
  settings: {
    /** «Guardado {time}». */
    savedAt: string
    noChanges: string
    back: string
  }
  responsivePanel: {
    close: string
  }
  activityFeed: {
    seeAll: string
    empty: string
  }
  /** Canvas DS v3 (wave 3): bulk selection, mobile table, facet filter. */
  dataTableBulk: {
    /** Name of the bulk actions toolbar. */
    toolbar: string
    selectedOne: string
    /** «{count} selecionados». */
    selected: string
    /** «{count} selecionados de {total}». */
    selectedOf: string
    /** «Selecionar todos os {total}». */
    selectAll: string
    /** «Todos os {total} selecionados». */
    allSelected: string
    clear: string
    /** «{count} não foram alterados». */
    failed: string
    failedOne: string
  }
  dataTableMobile: {
    /** Accessible name of the horizontally scrollable table region. */
    scrollRegion: string
  }
  facetFilter: {
    /** «{count} selecionados» (from 3 selected values). */
    selectedCount: string
    clear: string
    noOptions: string
    /** Drawer footer: «Mostrar {count} resultados». */
    show: string
    /** Accessible name of the search: «Procurar em {label}». */
    search: string
    searchPlaceholder: string
    /** The search matches no option. */
    noResults: string
  }
  secretField: {
    show: string
    hide: string
    copy: string
    copied: string
    /** Accessible text of the masked value. */
    hidden: string
    /** Why the value is masked. */
    help: string
  }
  codeField: {
    label: string
    help: string
    /** «Pode pedir outro código daqui a {seconds} segundos.» */
    resendIn: string
    resendReady: string
    resend: string
    /** «Escreva os {length} algarismos do código.» */
    incomplete: string
  }
  tag: {
    /** «Remover {value}». */
    remove: string
  }
  tagInput: {
    placeholder: string
    /** Announced after adding. */
    added: string
    /** Announced after removing. */
    removed: string
    /** At `maxTags`: «Pode adicionar até {max}.» */
    max: string
    duplicate: string
  }
  iconPicker: {
    label: string
    placeholder: string
    searchPlaceholder: string
    /** No icon matches the search. */
    noResults: string
    none: string
  }
  dueIndicator: {
    /** «Faltam {count} dias». */
    daysLeft: string
    dayLeft: string
    today: string
    /** «Atrasada {count} dias». */
    overdueDays: string
    overdueDay: string
    none: string
    /** The process is suspended, so the clock stops. */
    paused: string
    /** «Concluída a {date}». */
    doneOn: string
  }
  taskCard: {
    /** State chip. */
    unassigned: string
    mine: string
    other: string
    overdue: string
    suspended: string
    done: string
    /** «Grupo {name}». */
    group: string
    assignedToYou: string
    /** «{name} está a tratar». */
    handledBy: string
    claim: string
    claiming: string
    open: string
    view: string
    viewProcess: string
  }
  processTimeline: {
    /** Name of the list. */
    label: string
    /** Appended to a completed step's name. */
    completed: string
    /** Appended to the current step's name. */
    current: string
    /** Current step: «Com {name} {since}», `since` is «há 2 dias». */
    currentWith: string
  }
  milestoneStepper: {
    /** Visible chip: «{done}/{total}». */
    tasks: string
    /** Read instead of the chip. */
    tasksSr: string
    /** Vertical header: «Fase {current} de {total} · {done} de {all} tarefas feitas». */
    summary: string
    stateDone: string
    stateCurrent: string
    stateLate: string
    statePending: string
  }
  taskDecision: {
    /** Legend of the outcomes. */
    decision: string
    reason: string
    reasonRequired: string
    decisionRequired: string
    saveDraft: string
    saving: string
    complete: string
    completing: string
  }
  chartCard: {
    /** View toggle: the chart. */
    chart: string
    /** View toggle: the same data as a table. */
    table: string
    /** Accessible name of the view toggle. */
    view: string
    loading: string
    errorTitle: string
    retry: string
    emptyTitle: string
    /** Table column with the row total. */
    total: string
    /** Table header of the series column. */
    series: string
    /** Default error text when the app gives none. */
    errorMessage: string
    /** Accessible name of the chart image: it points to the table. */
    chartLabel: string
  }
  scopedPicker: {
    /** Shown instead of the list until a scope is chosen. */
    scopeFirst: string
    selectedOne: string
    selected: string
    /** Why the confirm button cannot save. */
    noneSelected: string
    empty: string
    loading: string
    filter: string
    alreadyAssigned: string
    /** Counter of new picks. */
    newOne: string
    newMany: string
    existingOne: string
    existingMany: string
    noDescription: string
    validUntil: string
    validUntilHelp: string
    reason: string
    reasonHelp: string
  }
  entitySwitcher: {
    /** Accessible name of the switcher button. */
    label: string
    /** Small caption under the entity name. */
    caption: string
    /** Marks the current entity in the list. */
    current: string
  }
  authCard: {
    /** Legend of the required mark. */
    required: string
    /** Accessible name of the top bar with language and theme. */
    controls: string
  }
  signIn: {
    title: string
    intro: string
    username: string
    password: string
    /** Visible label of the reveal toggle; it stays the same, the state is `aria-pressed`. */
    show: string
    forgot: string
    submit: string
    submitting: string
    /** Wrong credentials; never says which field failed. */
    invalid: string
    /** «Tem mais {attempts} tentativas…», appended to `invalid` when the count is known. */
    attemptsLeft: string
    attemptsLeftOne: string
    /** «… às {time}, daqui a {minutes} minutos. …» */
    locked: string
    lockedOne: string
  }
  otp: {
    title: string
    /** «Enviámos um código de {length} algarismos para {destination}. É válido durante {minutes} minutos.» */
    sent: string
    verify: string
    verifying: string
    /** «… Confirme os {length} algarismos …» */
    invalid: string
    expired: string
    sendNew: string
    /** «Enviámos um novo código para {destination}.» */
    resent: string
    switchAccount: string
  }
  caseFile: {
    /** Accessible name of the section navigation. */
    sections: string
    history: string
    notes: string
    notesEmpty: string
    newNote: string
    /** Help under the new-note box. */
    notesHelp: string
    noteRequired: string
    noteFailed: string
    saveNote: string
    savingNote: string
    documents: string
    documentsEmpty: string
    /** Accessible name of the download link. `{name}` is the file name. */
    download: string
    /** Link next to the history title to the full audit page, filtered by this entity. */
    viewInAudit: string
  }
  /** Wave 6: audit log and before/after of a change. */
  auditLog: {
    before: string
    after: string
    empty: string
    showChanges: string
    reason: string
    export: string
    loadMore: string
    loading: string
    emptyTitle: string
    emptyDescription: string
    /** Audit page column headers. */
    columnDate: string
    columnAction: string
    columnActor: string
    columnTarget: string
    columnResult: string
    /** `result: "success"` / `"denied"`. */
    resultSuccess: string
    resultDenied: string
    /** An empty cell (no result). */
    none: string
    /** Title of the dialog behind «Ver alterações» on the audit page. */
    changesTitle: string
    /** The filter panel toggle, closed and open. */
    filtersOpen: string
    filtersClose: string
    /** Empty state when the filters match nothing. */
    noMatchTitle: string
    noMatchText: string
    clearFilters: string
  }
  sortableList: {
    /** Accessible name of a row's drag handle. `{label}` is the row's name. */
    handle: string
    /** Screen reader instructions, read as the handle's description. */
    instructions: string
    /** Announced when an item is picked up. `{label}`, `{position}`, `{total}`. */
    lifted: string
    /** Announced on each move while lifted. `{position}`, `{total}`. */
    moved: string
    /** Announced when an item is dropped. `{label}`, `{position}`, `{total}`. */
    dropped: string
    /** Announced when Esc cancels a move. */
    cancelled: string
    /** Row menu item: move the row one place up. */
    moveUp: string
    /** Row menu item: move the row one place down. */
    moveDown: string
  }
  workQueue: {
    /** Back control of the split view on narrow screens. */
    back: string
    /** Default region names of the split view. */
    list: string
    detail: string
    loading: string
    empty: string
    /** Wide screens, nothing open yet. */
    noSelection: string
    claiming: string
    claimFailed: string
    claim: string
    /** «{name} está a tratar». */
    lockedBy: string
  }
  receipt: {
    number: string
    print: string
    verifyTitle: string
    verifyHelp: string
    qrLabel: string
    issued: string
    issuedBy: string
    pageOf: string
    void: string
    replacedBy: string
    valid: string
    validText: string
    voidTitle: string
    voidText: string
    notFound: string
    notFoundText: string
  }
  treeView: {
    /** «Mover para cima» in a row's actions. */
    moveUp: string
    /** «Mover para baixo» in a row's actions. */
    moveDown: string
    /** Announced after a move inside a parent: `{name}`, `{position}`, `{total}`, `{parent}`. */
    moved: string
    /** Announced after a move at the top level: `{name}`, `{position}`, `{total}`. */
    movedRoot: string
    /** Screen-reader text after a node's count: «3 itens». */
    countLabel: string
    /** Status text while the tree loads. */
    loading: string
    /** Title of the empty state. */
    empty: string
  }
  severity: {
    /** Screen-reader prefix of an error message. */
    error: string
    /** Screen-reader prefix of a warning. */
    warning: string
    /** Screen-reader prefix of a success message. */
    success: string
    /** Screen-reader prefix of an information message. */
    info: string
  }
  alert: {
    /** Default text of the alert link when no `label` is passed. */
    link: string
  }
  charts: {
    /** Header of the row-label column in a chart's screen-reader data table. */
    category: string
    /** Legend label of a data row without a `nameKey` value. `{index}` is replaced with its 1-based position. */
    itemFallback: string
  }
}

/**
 * Default string catalog (Portuguese). `IGRP_I18N_DEFAULTS_EN` and
 * `IGRP_I18N_DEFAULTS_FR` are the other platform languages; the parity test
 * keeps the three in step. Consumers wrap their app tree in
 * `IGRPI18nProvider` to pick a catalog or override keys.
 */
export const IGRP_I18N_DEFAULTS_PT: IGRPI18nStrings = {
  dataTable: {
    expandRow: "Expandir detalhes",
    collapseRow: "Recolher detalhes",
    clearFilters: "Limpar",
    notFound: "Nenhum registo encontrado.",
    filterLabel: "Filtrar",
    clearFilter: "Limpar filtro",
    sortLabel: "Ordenar",
    sortAscending: "Ordenar ascendente",
    sortAscendingShort: "Ascendente",
    sortDescending: "Ordenar descendente",
    sortDescendingShort: "Descendente",
    selectAll: "Selecionar tudo",
    selectRow: "Selecionar linha",
    toggleRow: "Alternar linha",
    selectRowFor: "Selecionar {name}",
    openActions: "Abrir ações",
    actionsFor: "Ações para {name}",
    actionsColumn: "Ações",
    toggleColumns: "Alternar colunas",
    view: "Ver",
    firstPage: "Ir para a primeira página",
    previousPage: "Ir para a página anterior",
    nextPage: "Ir para a página seguinte",
    previous: "Anterior",
    next: "Seguinte",
    lastPage: "Ir para a última página",
    resultsPerPage: "Resultados por página",
    resultsPerPagePlaceholder: "Selecionar número de resultados",
    perPageSuffix: "/ página",
    filterDatePlaceholder: "Selecionar data…",
    filterSelectPlaceholder: "Selecionar…",
    filterSearchPlaceholder: "Pesquisar…",
    filterNoResults: "Nenhum resultado encontrado.",
    rowsPerPage: "Registos por página",
    rangeOf: "de",
    pageOf: "Página {page} de {total}",
    goToPage: "Página {page}",
    notAvailable: "N/D",
    minPlaceholder: "Mín.",
    maxPlaceholder: "Máx.",
    minLabel: "{label} mín.",
    maxLabel: "{label} máx.",
  },
  inputPhone: {
    placeholder: "Introduza o número de telefone",
    selectCountry: "Selecionar país",
    countrySelectorLabel: "Selecionar país",
    countrySelectorValue: "Indicativo: {country} +{code}",
    searchCountry: "Pesquisar país ou indicativo",
  },
  inputPassword: {
    showPasswordLabel: "Mostrar palavra-passe",
    hidePasswordLabel: "Ocultar palavra-passe",
  },
  inputNumber: {
    incrementLabel: "Incrementar",
    decrementLabel: "Decrementar",
    invalidValueMessage: "Introduza um número válido",
  },
  inputColor: {
    pickerLabel: "Seletor de cor",
    valueLabel: "Valor da cor",
    formatSelectorLabel: "Formato da cor",
    invalidValueMessage: "Introduza uma cor válida",
    contrastPass: "Contraste {ratio}:1. Legível.",
    contrastWarn:
      "Contraste {ratio}:1. Serve para texto grande e ícones, mas o texto normal fica difícil de ler (mínimo 4,5:1).",
    contrastFail: "Contraste {ratio}:1. Abaixo de 3:1 não é possível guardar: escureça a cor ou use texto escuro.",
    contrastSample: "Botão de exemplo",
  },
  button: {
    loadingText: "A carregar…",
  },
  calendar: {
    dayToday: "Hoje, {date}",
    daySelected: "{date}, selecionado",
    nextMonth: "Mês seguinte",
    previousMonth: "Mês anterior",
    monthDropdown: "Escolher o mês",
    yearDropdown: "Escolher o ano",
    weekNumber: "Semana {week}",
    weekNumberHeader: "Número da semana",
  },
  datePicker: {
    clear: "Limpar data",
    open: "Selecionar data",
    placeholder: "Selecionar data",
    startDate: "Hora de início",
    endDate: "Hora de fim",
    apply: "Aplicar período",
    cancel: "Cancelar",
    presets: "Períodos",
    presetToday: "Hoje",
    presetLast7: "Últimos 7 dias",
    presetLast30: "Últimos 30 dias",
    presetThisMonth: "Este mês",
    presetLastMonth: "Mês passado",
    holiday: "Feriado: {name}",
    businessDays: "{count} dias úteis",
    businessDaysOne: "1 dia útil",
  },
  inputSelect: {
    placeholder: "Selecionar uma opção",
    searchPlaceholder: "Pesquisar...",
    searchLabel: "Pesquisar opções",
    clearSearch: "Limpar pesquisa",
  },
  inputUrl: {
    protocolLabel: "Protocolo",
  },
  combobox: {
    placeholder: "Selecionar…",
    notFound: "Nenhum item encontrado.",
    searchPlaceholder: "Pesquisar...",
    otherGroup: "Outros",
    loading: "A carregar…",
    loadError: "Não foi possível carregar as opções. Verifique a ligação e tente novamente.",
    retry: "Tentar novamente",
    noResultsFor: "Sem resultados para «{query}».",
  },
  commandDialog: {
    title: "Paleta de comandos",
    description: "Pesquise e execute um comando.",
  },
  multiSelect: {
    placeholder: "Selecione as opções",
    searchPlaceholder: "Pesquisar...",
    notFound: "Nenhuma opção encontrada.",
    selectedCount: "{count} opções selecionadas",
    tally: "{count} de {total}",
    tallyMax: " (máx. {max})",
    selectAll: "Selecionar tudo",
    clear: "Limpar",
    removeChip: "Remover {label}",
  },
  radioGroup: {
    empty: "Sem opções disponíveis.",
  },
  switch: {
    saving: "A guardar…",
    saved: "Preferência guardada.",
    saveFailed: "Não foi possível guardar. Tente de novo.",
  },
  alertDialog: {
    action: "Confirmar",
    cancel: "Cancelar",
    error: "Não foi possível concluir. Tente novamente.",
  },
  banner: {
    cookieLabel: "Aviso de cookies",
    dismiss: "Fechar",
    learnMore: "Saber mais",
    accept: "Aceitar",
    decline: "Recusar",
    environmentTest: "TESTES",
    environmentTestText: "Ambiente de testes: os dados não são reais.",
    environmentStaging: "PRÉ-PRODUÇÃO",
    environmentStagingText: "Ambiente de pré-produção: confirme antes de alterar dados.",
    environmentTraining: "FORMAÇÃO",
    environmentTrainingText: "Ambiente de formação: os dados não são reais.",
    environmentRegion: "Ambiente",
  },
  notification: {
    close: "Fechar notificação",
  },
  modalDialog: {
    close: "Fechar",
    contentDescription: "Conteúdo do diálogo",
  },
  avatar: {
    iconIndicator: "Indicador",
    currentUser: "Utilizador atual",
    status: "Estado: {status}",
  },
  chat: {
    description: "Pergunte-me o que quiser!",
    you: "Você",
    messagePlaceholder: "Escreva a sua mensagem…",
    sendMessage: "Enviar mensagem",
    errorMessage: "Ocorreu um erro. Por favor tente novamente.",
    sentContent: "Conteúdo enviado",
    assistant: "Assistente",
    messageLabel: "Mensagem",
  },
  imageCropper: {
    zoomSlider: "Ampliação",
    crop: "Recortar",
    croppedResult: "Resultado recortado",
    previewPlaceholder: "Pré-visualização da imagem",
  },
  stepper: {
    processSteps: "Etapas do processo",
    scrollPrevious: "Ver etapas anteriores",
    scrollNext: "Ver etapas seguintes",
    step: "Passo",
    completed: "concluído",
    stepOf: "Etapa {step} de {total}",
    stepDone: "concluída",
    nextStep: "a seguir: {title}",
    stepErrors: "{count} campos por corrigir",
    stepErrorsOne: "1 campo por corrigir",
  },
  accordion: {
    empty: "Sem registos.",
  },
  tabs: {
    scrollLeft: "Deslocar separadores para a esquerda",
    scrollRight: "Deslocar separadores para a direita",
  },
  pageHeader: {
    back: "Voltar",
  },
  pdfViewer: {
    close: "Fechar",
    openInNewTab: "Abrir num novo separador",
    loadError: "Não foi possível carregar o PDF",
    notFound: "Nenhum ficheiro encontrado",
    viewerTitle: "Visualizador de PDF - {name}",
    viewerLabel: "Visualizador de PDF para {name}",
  },
  loadingSpinner: {
    label: "A carregar…",
  },
  menuNavigation: {
    title: "Navegação",
  },
  toast: {
    title: "Notificação",
    loading: "A processar…",
    success: "Concluído.",
    error: "Não foi possível concluir. Tente novamente.",
    warning: "Verifique antes de continuar.",
    close: "Fechar notificação",
    region: "Notificações",
    info: "Tem uma nova informação.",
    repeated: "{count}×",
  },
  videoEmbed: {
    invalidUrl: "URL de vídeo inválido",
  },
  table: {
    actions: "Ações",
  },
  form: {
    submissionErrorTitle: "Erro ao submeter formulário",
    submissionErrorFallback: "Não foi possível enviar o formulário. Tente novamente.",
    required: "obrigatório",
    errorSummaryOne: "Corrija 1 campo para continuar",
    errorSummaryOther: "Corrija {count} campos para continuar",
    errorSummaryItem: "{label}: {message}",
    saving: "A guardar…",
  },
  multiStepForm: {
    previous: "Anterior",
    next: "Próximo",
    submit: "Submeter",
  },
  money: {
    accessible: "{amount} escudos",
    euros: "≈ {amount}",
  },
  currencyField: {
    unit: "em escudos",
    invalid: "Indique um montante, p. ex. 12.500$50.",
    code: "CVE",
    max: "O máximo é {max}.",
    euros: "≈ {amount} ao câmbio fixo de {rate}.",
  },
  dateTime: {
    placeholder: "dd/mm/aaaa, hh:mm",
  },
  dateField: {
    placeholder: "dd/mm/aaaa",
    pick: "Escolher data, {date}",
    pickEmpty: "Escolher data",
    format: "Escreva a data como dd/mm/aaaa.",
    month: "O mês vai de 1 a 12.",
    year: "Indique o ano com 4 algarismos, p. ex. 2026.",
    daysInMonth: "{month} tem {days} dias.",
    min: "Indique uma data a partir de {date}.",
    max: "Indique uma data até {date}.",
  },
  phoneField: {
    invalidCv: "Indique os 7 algarismos do número.",
    invalid: "Indique um número de telefone válido para o país escolhido.",
  },
  fileUpload: {
    meta: "{type} · {size}",
    progress: "{percent} % · faltam {time}",
    progressNoTime: "{percent} %",
    seconds: "{n} s",
    minutes: "{n} min",
    uploaded: "Carregado",
    failed: "O envio falhou. Tente novamente.",
    failedAt: "Falhou a {percent} %. O ficheiro continua aqui.",
    retry: "Tentar novamente",
    retryFile: "Tentar novamente {name}",
    resume: "Retomar",
    resumeFile: "Retomar {name}",
    tooLarge: "Tem {size}; o máximo é {max}.",
    wrongType: "É {type}; aceita-se {types}.",
    tooMany: "O máximo é {n} ficheiros.",
    rejected: "Este ficheiro não pode ser enviado.",
    busy: "Aguarde que os ficheiros acabem de carregar.",
    chooseFile: "Escolher ficheiro",
  },
  identifierField: {
    search: "Pesquisar",
    searching: "A pesquisar…",
    missingDigits: "Faltam {n} algarismos.",
    missingDigit: "Falta 1 algarismo.",
    missingChars: "Faltam {n} caracteres.",
    missingChar: "Falta 1 carácter.",
    found: "Dados confirmados no registo",
    unverified: "Por verificar",
    unverifiedHint: "O registo não respondeu. Preencha os dados à mão.",
    notFound: "Não existe nenhum documento com este número. Confirme o número.",
    failed: "Não foi possível pesquisar. Tente novamente.",
  },
  addressField: {
    island: "Ilha",
    municipality: "Concelho",
    parish: "Freguesia",
    choose: "Escolha…",
    needIsland: "Escolha primeiro a ilha.",
    needMunicipality: "Escolha primeiro o concelho.",
    onlyMunicipality: "É o único concelho de {island}, já escolhido.",
    onlyParish: "É a única freguesia de {municipality}, já escolhida.",
    abroad: "A morada é fora de Cabo Verde",
    country: "País",
    city: "Cidade",
    address: "Morada",
  },
  assignmentList: {
    searchLabel: "Pesquisar em {label}",
    count: "{count} de {total} ativas",
    loading: "A carregar…",
    noItems: "Ainda não há nada para atribuir.",
    noResults: "Sem resultados para «{query}».",
    pendingOne: "1 alteração por guardar",
    pendingOther: "{n} alterações por guardar",
    reason: "Motivo (opcional)",
    reasonHint: "Fica no registo de auditoria.",
    save: "Guardar",
    saving: "A guardar…",
    nothingToSave: "Não há alterações para guardar.",
    saved: "Alterações guardadas",
    activatedOne: "1 ativada",
    activatedOther: "{n} ativadas",
    deactivatedOne: "1 desativada",
    deactivatedOther: "{n} desativadas",
    saveFailed: "Não foi possível guardar. Tente novamente.",
  },
  formList: {
    addItem: "Adicionar",
    removeItem: "Remover item {index}",
    item: "Item {index}",
    removed: "{label} removido.",
    removeDialogTitle: "Remover {label}?",
    removeDialogDescription: "Pode voltar a adicioná-lo antes de guardar.",
    removeDialogConfirm: "Remover",
  },
  inputFile: {
    uploadProgress: "Progresso do envio de {name}",
    dropzoneLabel: "Arraste ficheiros aqui ou clique para selecionar",
    dropzoneHint: "Tipos aceites",
    removeFile: "Remover {name}",
    removeAllFiles: "Remover todos",
    dragActive: "Largue para enviar",
    dragReject: "Alguns ficheiros serão rejeitados",
    maxSize: "Tamanho máx:",
    maxFiles: "Máx de ficheiros:",
    rejectedTitle: "Erro no upload",
    cancelUpload: "Cancelar envio de {name}",
  },
  copyTo: {
    nothingToCopy: "Nenhum conteúdo para copiar",
    copied: "Copiado para a área de transferência",
    copyFailed: "Não foi possível copiar para a área de transferência",
    clickToCopy: "Clique para copiar",
  },
  richText: {
    editorLabel: "Editor de texto",
    placeholder: "Comece a escrever aqui…",
    variablesHint: "Clique numa variável para a inserir na posição do cursor.",
    showMore: "Ver mais",
    showLess: "Ver menos",
    toolbar: "Formatação",
    undo: "Desfazer",
    redo: "Refazer",
    bold: "Negrito",
    italic: "Itálico",
    underline: "Sublinhado",
    strike: "Riscado",
    highlight: "Realce",
    subscript: "Subscrito",
    superscript: "Sobrescrito",
    clearFormatting: "Remover formatação",
    heading: "Título {level}",
    bulletList: "Lista com marcas",
    orderedList: "Lista numerada",
    blockquote: "Citação",
    indent: "Aumentar avanço",
    outdent: "Diminuir avanço",
    horizontalRule: "Linha horizontal",
    alignLeft: "Alinhar à esquerda",
    alignCenter: "Alinhar ao centro",
    alignRight: "Alinhar à direita",
    alignJustify: "Justificar",
    link: "Inserir hiperligação",
    linkUrl: "URL",
    linkApply: "Aplicar",
    linkInvalid: "Endereço inválido.",
    linkRemove: "Remover",
    table: "Tabela",
    tableInsert: "Inserir tabela 3×3",
    tableColumnBefore: "Coluna antes",
    tableColumnAfter: "Coluna depois",
    tableDeleteColumn: "Eliminar coluna",
    tableRowBefore: "Linha antes",
    tableRowAfter: "Linha depois",
    tableDeleteRow: "Eliminar linha",
    tableMergeOrSplit: "Unir / dividir células",
    tableDelete: "Eliminar tabela",
    specialCharacter: "Carácter especial",
    textColor: "Cor do texto",
    fontSize: "Tamanho do texto",
    defaultFormat: "Predefinido",
    colorBlack: "Preto",
    colorGray: "Cinzento",
    colorRed: "Vermelho",
    colorOrange: "Laranja",
    colorGreen: "Verde",
    colorBlue: "Azul",
    colorPurple: "Roxo",
  },
  dialog: {
    close: "Fechar",
  },
  sheet: {
    close: "Fechar",
  },
  sidebar: {
    toggle: "Alternar barra lateral",
    title: "Barra lateral",
    description: "Mostra a barra lateral em dispositivos móveis.",
  },
  carousel: {
    label: "Carrossel",
    previous: "Diapositivo anterior",
    next: "Diapositivo seguinte",
  },
  pagination: {
    label: "Paginação",
    morePages: "Mais páginas",
    previous: "Anterior",
    next: "Seguinte",
    goToPrevious: "Ir para a página anterior",
    goToNext: "Ir para a página seguinte",
  },
  breadcrumb: {
    label: "Caminho",
    more: "Mais",
  },
  inputAddons: {
    selectOption: "Selecionar opção",
  },
  inputSearch: {
    submit: "Pesquisar",
  },
  lookupField: {
    clear: "Limpar",
    moreInfo: "Mais informação",
  },
  infoTip: {
    moreInfoAbout: "Mais informação sobre {label}",
  },
  textarea: {
    counterUsed: "Caracteres utilizados:",
    counterOf: "de",
    counterNear: "Está perto do limite de {max} caracteres.",
    counterLimit: "Chegou ao limite de {max} caracteres.",
  },
  loadingState: {
    slow: "Ainda a carregar. Pode demorar um pouco mais.",
    cancel: "Cancelar",
  },
  inlineError: {
    retry: "Tentar novamente",
    retrying: "A tentar…",
    details: "Detalhe técnico",
    reference: "ref. {ref}",
  },
  confirmDialog: {
    typeToConfirm: "Escreva {text} para confirmar",
    mismatch: "Escreva {text} exatamente, com maiúsculas.",
    copy: "Copiar",
    copied: "Copiado",
    reason: "Motivo",
    reasonOptional: "Motivo (opcional)",
    reasonRequired: "Indique o motivo.",
  },
  status: {
    active: "Ativo",
    activeF: "Ativa",
    inactive: "Inativo",
    inactiveF: "Inativa",
    pending: "Pendente",
    expired: "Expirado",
    expiredF: "Expirada",
    deleted: "Eliminado",
    deletedF: "Eliminada",
    suspended: "Suspenso",
    suspendedF: "Suspensa",
    review: "Em análise",
    error: "Com erro",
    success: "Concluído",
    successF: "Concluída",
    warning: "Atenção",
    unknown: "—",
  },
  listToolbar: {
    filters: "Filtros",
    filtersCount: "Filtros ({count})",
    clear: "Limpar filtros",
    clearShort: "Limpar",
    result: "{count} {noun}",
    resultOf: "{count} de {total} {noun}",
    show: "Mostrar {count} {noun}",
  },
  entityHeader: { copy: "Copiar", copied: "Copiado", moreActions: "Mais ações" },
  inlineEdit: { edit: "Editar {label}", save: "Guardar", cancel: "Cancelar" },
  tabsNav: { more: "Mais secções", loadingSection: "A carregar {section}…" },
  formDialog: {
    leaveTitle: "Sair sem guardar?",
    leaveDescription: "As alterações perdem-se.",
    leaveConfirm: "Sair sem guardar",
    keepEditing: "Continuar a editar",
    unsaved: "Alterações por guardar",
    cancel: "Cancelar",
    createAnother: "Criar e adicionar outro",
  },
  formSection: { errorsOne: "1 erro", errorsOther: "{count} erros", optional: "(opcional)" },
  settings: { savedAt: "Guardado {time}", noChanges: "Sem alterações", back: "Voltar" },
  responsivePanel: { close: "Fechar" },
  activityFeed: { seeAll: "Ver auditoria completa", empty: "Sem atividade recente." },
  dataTableBulk: {
    toolbar: "Ações em lote",
    selectedOne: "1 selecionado",
    selected: "{count} selecionados",
    selectedOf: "{count} selecionados de {total}",
    selectAll: "Selecionar todos os {total}",
    allSelected: "Todos os {total} selecionados",
    clear: "Limpar seleção",
    failed: "{count} não foram alterados",
    failedOne: "1 não foi alterado",
  },
  dataTableMobile: { scrollRegion: "Tabela: deslize para ver mais colunas" },
  facetFilter: {
    selectedCount: "{count} selecionados",
    clear: "Limpar filtro",
    noOptions: "Sem opções",
    show: "Mostrar {count} resultados",
    search: "Procurar em {label}",
    searchPlaceholder: "Procurar…",
    noResults: "Sem resultados",
  },
  secretField: {
    show: "Mostrar",
    hide: "Ocultar",
    copy: "Copiar",
    copied: "Copiado",
    hidden: "Segredo oculto",
    help: "O valor fica oculto para não aparecer em partilhas de ecrã. O botão Copiar copia sempre o valor completo.",
  },
  codeField: {
    label: "Código de verificação",
    help: "Pode colar o código; espaços e hífenes são ignorados.",
    resendIn: "Pode pedir outro código daqui a {seconds} segundos.",
    resendReady: "Já pode pedir outro código.",
    resend: "Reenviar código",
    incomplete: "Escreva os {length} algarismos do código.",
  },
  tag: {
    remove: "Remover {value}",
  },
  tagInput: {
    placeholder: "Adicionar…",
    added: "{value} adicionado",
    removed: "{value} removido",
    max: "Pode adicionar até {max}.",
    duplicate: "«{value}» já está na lista.",
  },
  iconPicker: {
    label: "Ícone",
    placeholder: "Escolher ícone",
    searchPlaceholder: "Pesquisar ícone",
    noResults: "Sem ícones para «{query}».",
    none: "Sem ícone",
  },
  dueIndicator: {
    daysLeft: "Faltam {count} dias",
    dayLeft: "Falta 1 dia",
    today: "Vence hoje",
    overdueDays: "Atrasada {count} dias",
    overdueDay: "Atrasada 1 dia",
    none: "Sem prazo",
    paused: "Prazo parado",
    doneOn: "Concluída a {date}",
  },
  taskCard: {
    unassigned: "Por atribuir",
    mine: "Atribuída a mim",
    other: "Atribuída a outra pessoa",
    overdue: "Em atraso",
    suspended: "Processo suspenso",
    done: "Concluída",
    group: "Grupo {name}",
    assignedToYou: "Atribuída a si",
    handledBy: "{name} está a tratar",
    claim: "Atribuir a mim",
    claiming: "A atribuir…",
    open: "Abrir tarefa",
    view: "Ver tarefa",
    viewProcess: "Ver processo",
  },
  processTimeline: {
    label: "Etapas do processo",
    completed: "concluída",
    current: "etapa atual",
    currentWith: "Com {name} {since}",
  },
  milestoneStepper: {
    tasks: "{done}/{total}",
    tasksSr: "{done} de {total} tarefas",
    summary: "Fase {current} de {total} · {done} de {all} tarefas feitas",
    stateDone: "concluída",
    stateCurrent: "etapa atual",
    stateLate: "etapa atual, atrasada",
    statePending: "por fazer",
  },
  taskDecision: {
    decision: "Decisão",
    reason: "Motivo",
    reasonRequired: "Escreva o motivo: o requerente recebe-o.",
    decisionRequired: "Escolha uma decisão.",
    saveDraft: "Guardar rascunho",
    saving: "A guardar…",
    complete: "Concluir tarefa",
    completing: "A concluir…",
  },
  chartCard: {
    chart: "Gráfico",
    table: "Tabela",
    view: "Vista",
    loading: "A carregar os dados do gráfico",
    errorTitle: "Não foi possível carregar o gráfico",
    retry: "Tentar de novo",
    emptyTitle: "Ainda não há dados",
    total: "Total",
    series: "Série",
    errorMessage: "O serviço não respondeu. Tente daqui a pouco.",
    chartLabel: "Gráfico «{title}». Os mesmos dados estão na tabela.",
  },
  scopedPicker: {
    scopeFirst: "Escolha primeiro um valor em «{scope}»: a lista depende dele.",
    selectedOne: "1 selecionado",
    selected: "{count} selecionados",
    noneSelected: "Escolha pelo menos um.",
    empty: "Não há itens neste âmbito.",
    loading: "A carregar…",
    filter: "Filtrar por nome",
    alreadyAssigned: "Já atribuído",
    newOne: "1 novo",
    newMany: "{count} novos",
    existingOne: "1 já atribuído",
    existingMany: "{count} já atribuídos",
    noDescription: "Sem descrição",
    validUntil: "Válido até",
    validUntilHelp: "Deixe vazio para não expirar.",
    reason: "Motivo (opcional)",
    reasonHelp: "Fica registado na auditoria com a data e o seu nome.",
  },
  entitySwitcher: {
    label: "Trocar de entidade",
    caption: "Entidade",
    current: "atual",
  },
  authCard: {
    required: "obrigatório",
    controls: "Preferências",
  },
  signIn: {
    title: "Iniciar sessão",
    intro: "Use o email ou o nome de utilizador da sua conta institucional.",
    username: "Email ou nome de utilizador",
    password: "Palavra-passe",
    show: "Mostrar",
    forgot: "Esqueceu-se da palavra-passe?",
    submit: "Entrar",
    submitting: "A entrar…",
    invalid: "Os dados de acesso não estão corretos. Confirme e tente de novo.",
    attemptsLeft: "Tem mais {attempts} tentativas antes de a conta ficar bloqueada durante 15 minutos.",
    attemptsLeftOne: "Tem mais 1 tentativa antes de a conta ficar bloqueada durante 15 minutos.",
    locked:
      "A conta está bloqueada depois de 5 tentativas falhadas. Pode tentar de novo às {time}, daqui a {minutes} minutos. Pode recuperar a palavra-passe já.",
    lockedOne:
      "A conta está bloqueada depois de 5 tentativas falhadas. Pode tentar de novo às {time}, daqui a 1 minuto. Pode recuperar a palavra-passe já.",
  },
  otp: {
    title: "Código de verificação",
    sent: "Enviámos um código de {length} algarismos para {destination}. É válido durante {minutes} minutos.",
    verify: "Verificar",
    verifying: "A verificar…",
    invalid: "O código não está correto. Confirme os {length} algarismos e tente de novo.",
    expired: "O código expirou. Peça um novo código; o anterior deixa de funcionar.",
    sendNew: "Enviar novo código",
    resent: "Enviámos um novo código para {destination}.",
    switchAccount: "Entrar com outra conta",
  },
  caseFile: {
    sections: "Secções do dossiê",
    history: "Histórico",
    notes: "Notas internas",
    notesEmpty: "Ainda não há notas.",
    newNote: "Nota nova",
    notesHelp:
      "Só quem tem acesso a este dossiê a vê; o titular nunca a recebe. Depois de guardada não se edita: corrige-se com uma nota nova.",
    noteRequired: "Escreva a nota.",
    noteFailed: "A nota não foi guardada. Tente de novo.",
    saveNote: "Guardar nota",
    savingNote: "A guardar…",
    documents: "Documentos",
    documentsEmpty: "Ainda não há documentos.",
    download: "Descarregar {name}",
    viewInAudit: "Ver na auditoria",
  },
  auditLog: {
    before: "antes",
    after: "depois",
    empty: "(vazio)",
    showChanges: "Ver alterações",
    reason: "Motivo: {reason}",
    export: "Exportar",
    loadMore: "Ver mais",
    loading: "A carregar o histórico…",
    emptyTitle: "Sem registos",
    emptyDescription: "Ainda não há alterações registadas.",
    columnDate: "Data",
    columnAction: "Ação",
    columnActor: "Utilizador",
    columnTarget: "Entidade",
    columnResult: "Resultado",
    resultSuccess: "Sucesso",
    resultDenied: "Recusado",
    none: "—",
    changesTitle: "Alterações",
    filtersOpen: "Período e filtros",
    filtersClose: "Fechar filtros",
    noMatchTitle: "Nenhum evento corresponde aos filtros",
    noMatchText: "Limpe os filtros para ver todos os eventos do período.",
    clearFilters: "Limpar filtros",
  },
  sortableList: {
    handle: "Reordenar {label}",
    instructions: "Para reordenar, prima espaço na pega, use as setas e prima espaço para largar. Esc cancela.",
    lifted: "{label} levantado. Posição {position} de {total}.",
    moved: "Posição {position} de {total}",
    dropped: "{label} largado na posição {position} de {total}",
    cancelled: "Reordenação cancelada.",
    moveUp: "Mover para cima",
    moveDown: "Mover para baixo",
  },
  workQueue: {
    back: "Voltar à lista",
    list: "Lista",
    detail: "Detalhe",
    loading: "A carregar a caixa de trabalho…",
    empty: "Não há pedidos por tratar.",
    noSelection: "Escolha um pedido na lista.",
    claiming: "A atribuir a si…",
    claimFailed: "Não foi possível atribuir o pedido a si. Tente novamente.",
    claim: "Atribuir a mim",
    lockedBy: "{name} está a tratar",
  },
  receipt: {
    number: "N.º {number}",
    print: "Imprimir",
    verifyTitle: "Verificar este comprovativo",
    verifyHelp: "Na página de verificação da entidade, com o código",
    qrLabel: "Código QR para verificar o comprovativo",
    issued: "Emitido a {date}",
    issuedBy: "Emitido a {date}, por {by}",
    pageOf: "Página {page} de {total}",
    void: "Anulado",
    replacedBy: "Substituído pelo comprovativo {number}",
    valid: "Comprovativo válido",
    validText: "{title}, emitido a {date} pela entidade «{issuer}».",
    voidTitle: "Comprovativo anulado",
    voidText: "Foi substituído a {date} pelo comprovativo {number}.",
    notFound: "Nenhum comprovativo com este código",
    notFoundText: "Confira os 12 caracteres. O código está por baixo do QR, no fim da página.",
  },
  treeView: {
    moveUp: "Mover para cima",
    moveDown: "Mover para baixo",
    moved: "«{name}» movido. Posição {position} de {total} em {parent}.",
    movedRoot: "«{name}» movido. Posição {position} de {total}.",
    countLabel: "itens",
    loading: "A carregar a árvore…",
    empty: "Ainda não há elementos",
  },
  severity: {
    error: "Erro",
    warning: "Aviso",
    success: "Sucesso",
    info: "Informação",
  },
  alert: {
    link: "Saber mais",
  },
  charts: {
    category: "Categoria",
    itemFallback: "Item {index}",
  },
}

/** @deprecated Renamed to {@link IGRP_I18N_DEFAULTS_PT}. Same object; removed in the next minor. */
export const IGRP_I18N_DEFAULTS_PT_PT: IGRPI18nStrings = IGRP_I18N_DEFAULTS_PT

/**
 * Locale used for `Intl` formatting inside the design system (numbers, dates).
 *
 * It has to be an explicit value rather than `undefined`: `undefined` resolves to
 * the *runtime* locale, which is the server's under SSR and the browser's on the
 * client, so any formatted value rendered on both sides hydrates with a mismatch.
 */
export const IGRP_DEFAULT_LOCALE = "pt-PT"

/** Deep-partial of {@link IGRPI18nStrings} — what consumers pass to `IGRPI18nProvider`. */
export type IGRPI18nStringsOverride = {
  [K in keyof IGRPI18nStrings]?: Partial<IGRPI18nStrings[K]>
}
