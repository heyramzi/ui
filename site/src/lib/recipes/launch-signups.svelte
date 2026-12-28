<script lang="ts">
	import { AreaChart, TrendPill } from "@heyramzi/ui/charts";
	import * as Card from "@heyramzi/ui/shadcn/card";

	// Sign-ups each day, from a week before the launch on 10 November.
	const signups = [
		14, 12, 17, 15, 9, 8, 16, 142, 118, 96, 84, 61, 38, 42, 67, 71, 64, 73, 69, 41, 46, 78, 83, 76,
		88, 81, 52, 57,
	];
	const start = Date.UTC(2026, 10, 3);
	const data = signups.map((count, i) => ({ date: new Date(start + i * 86_400_000), count }));
	const total = signups.reduce((sum, count) => sum + count, 0);
	const week = (from: number) => signups.slice(from, from + 7).reduce((sum, n) => sum + n, 0);
	const lift = (week(21) / week(0) - 1) * 100;
	const day = (v: unknown) =>
		(v as Date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
</script>

<Card.Root class="w-full max-w-2xl">
	<Card.Header>
		<Card.Title>Sign-ups around the launch</Card.Title>
		<Card.Description>
			A normal week went from {week(0)} to {week(21)} after the launch on {day(data[7].date)}.
		</Card.Description>
		<Card.Action><TrendPill delta={lift} format={(v) => `+${Math.round(v)}%`} /></Card.Action>
	</Card.Header>
	<Card.Content>
		<AreaChart
			{data}
			xKey="date"
			series={[{ key: "count", label: "Sign-ups", color: "var(--chart-2)" }]}
			reveal="light"
			resting={{ value: total, label: "4 weeks" }}
			formatX={day}
			height={240}
			label="Sign-ups per day around the launch"
		/>
	</Card.Content>
</Card.Root>
