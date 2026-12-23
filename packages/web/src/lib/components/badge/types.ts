import type { Snippet } from 'svelte'
import type {
	HTMLAnchorAttributes,
	HTMLAttributes,
} from 'svelte/elements'

export type BadgeType = 'warning' | 'primary' | 'secondary' | 'tertiary' | 'success' | 'danger' | 'outline'

export type BadgeContentProps = {
	children? : Snippet
	type?     : BadgeType
	link?     : HTMLAnchorAttributes
} & HTMLAttributes<HTMLSpanElement>
