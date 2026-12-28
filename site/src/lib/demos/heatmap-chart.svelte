<script lang="ts">
	import { HeatmapChart } from "@heyramzi/ui/charts";

	// A made-up year: a quiet January, a launch in May, 2 closed weeks in August.
	const load = [5, 8, 9, 11, 16, 10, 7, 6, 12, 13, 14, 8];
	const closed = (day: Date) => day.getMonth() === 7 && day.getDate() >= 3 && day.getDate() <= 16;
	const finished = Array.from({ length: 362 }, (_, i) => new Date(2026, 0, i + 1))
		.filter((day) => !closed(day))
		.map((date, i) => {
			const weekend = date.getDay() % 6 === 0;
			const swing = 0.35 + ((i * 37) % 23) / 17;
			const value = Math.round(load[date.getMonth()] * swing * (weekend ? 0.12 : 1));
			return { date, value };
		});

	const hours = [
		"8:00",
		"9:00",
		"10:00",
		"11:00",
		"12:00",
		"13:00",
		"14:00",
		"15:00",
		"16:00",
		"17:00",
		"18:00",
	];
	const messages = {
		Mon: [6, 31, 42, 38, 14, 9, 24, 29, 22, 13, 3],
		Tue: [4, 22, 35, 33, 12, 8, 27, 34, 25, 15, 5],
		Wed: [3, 18, 27, 24, 10, 7, 19, 21, 17, 9, 2],
		Thu: [5, 24, 36, 31, 13, 9, 26, 30, 27, 18, 6],
		Fri: [2, 16, 25, 21, 8, 5, 12, 10, 6, 2, 0],
	};
	const inbox = Object.entries(messages).flatMap(([y, row]) =>
		row.map((value, i) => ({ x: hours[i], y, value })),
	);
</script>

<div class="flex w-full flex-col gap-12">
	<HeatmapChart data={finished} yLabel="Tasks" label="Tasks finished in 2026" />
	<HeatmapChart
		data={inbox}
		color="var(--chart-2)"
		xLabel="Hour"
		yLabel="Messages"
		label="Client messages by hour"
		height={220}
	/>
</div>
