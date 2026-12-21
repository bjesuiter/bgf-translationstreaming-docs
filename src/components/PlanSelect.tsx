import type { RefObject } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface Props<T extends string> {
	label: string;
	labels: Record<T, string>;
	value: T;
	onChange: (value: T) => void;
	className?: string;
	container?: RefObject<HTMLDialogElement | null>;
}

export function PlanSelect<T extends string>({
	label,
	labels,
	value,
	onChange,
	className,
	container,
}: Props<T>) {
	const items = (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
	return (
		<Select<T>
			items={items}
			value={value}
			onValueChange={(next) => {
				if (next !== null) onChange(next);
			}}
		>
			<SelectTrigger aria-label={label} className={className}>
				<SelectValue />
			</SelectTrigger>
			<SelectContent container={container}>
				{items.map((item) => (
					<SelectItem key={item.value} value={item.value}>
						{item.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
