/**
 * The single source for what LupoButton, LupoCard and LupoChip accept.
 *
 * Three things are generated from this object, so they cannot drift apart:
 * the components' prop types, the headings and labels on the Components page,
 * and the spec and prompt an agent copies. Add or rename a value here first;
 * the type check then points at every place that has to follow.
 */
export const componentContract = {
  LupoButton: {
    title: "Buttons",
    variants: {
      primary: "Primary",
      secondary: "Secondary",
      accent: "Accent",
      outlined: "Outlined",
      ghost: "Ghost",
      shimmer: "Shimmer",
      gradient: "Gradient",
    },
    sizes: { sm: "Small", md: "Medium", lg: "Large" },
    flags: {
      loading: { label: "Loading" },
      disabled: { label: "Disabled" },
      isActive: { label: "Toggle", note: "ghost only" },
      asChild: { label: "As a link", note: "styles the single child element" },
    },
  },
  LupoCard: {
    title: "Cards",
    variants: {
      surface: "Surface",
      accent: "Accent",
      grid: "Grid",
      shimmer: "Shimmer",
      "dot-matrix": "Dot matrix",
      status: "Status",
    },
    statuses: { active: "Active", success: "Success", warning: "Warning", error: "Error" },
    flags: {
      hover: { label: "Hover", note: "default true" },
    },
  },
  LupoChip: {
    title: "Chips",
    variants: {
      default: "Default",
      accent: "Accent",
      technical: "Technical",
      success: "Success",
      warning: "Warning",
    },
    sizes: { sm: "Small", md: "Medium" },
  },
} as const

type Contract = typeof componentContract

export type ButtonVariant = keyof Contract["LupoButton"]["variants"]
export type ButtonSize = keyof Contract["LupoButton"]["sizes"]
export type ButtonFlag = keyof Contract["LupoButton"]["flags"]
export type CardVariant = keyof Contract["LupoCard"]["variants"]
export type CardStatus = keyof Contract["LupoCard"]["statuses"]
export type CardFlag = keyof Contract["LupoCard"]["flags"]
export type ChipVariant = keyof Contract["LupoChip"]["variants"]
export type ChipSize = keyof Contract["LupoChip"]["sizes"]

/** Object.entries that keeps the key type, for rendering labels from the contract. */
export function contractEntries<K extends string, V>(record: Readonly<Record<K, V>>) {
  return Object.entries(record) as [K, V][]
}

interface ContractEntry {
  variants: Record<string, string>
  sizes?: Record<string, string>
  statuses?: Record<string, string>
  flags?: Record<string, { label: string; note?: string }>
}

const union = (values: Record<string, string>) => Object.keys(values).join(" | ")

/** One `Component.prop?: type` line per prop, in contract order. */
export const componentSpec = contractEntries<string, ContractEntry>(componentContract).flatMap(
  ([name, { variants, sizes, statuses, flags }]) => [
    { key: `${name}.variant?`, value: union(variants) },
    ...(sizes ? [{ key: `${name}.size?`, value: union(sizes) }] : []),
    ...(statuses ? [{ key: `${name}.status?`, value: `${union(statuses)} (status variant only)` }] : []),
    ...contractEntries(flags ?? {}).map(([flag, { note }]) => ({
      key: `${name}.${flag}?`,
      value: note ? `boolean (${note})` : "boolean",
    })),
  ],
)

/** Totals for copy that states the system's scope, such as the Compare page. */
export const contractTotals = {
  components: Object.keys(componentContract).length,
  variants: Object.values(componentContract).reduce((total, { variants }) => total + Object.keys(variants).length, 0),
}

export const formatSpec = (facts: { key: string; value: string }[]) =>
  facts.map(({ key, value }) => `${key}: ${value}`).join("\n")
