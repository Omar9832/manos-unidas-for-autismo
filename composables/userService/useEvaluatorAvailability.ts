type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI";

type Block = {
	id: string;
	evaluatorId: string;
	dayOfWeek: DayOfWeek;
	startMin: number;
	endMin: number;
};

type AvailabilityResponse = {
	blocks: Block[];
	bookedSlots: { scheduledDate: string }[];
};

const DAY_INDEX: Record<DayOfWeek, number> = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5 };

export function useEvaluatorAvailability() {
	const data = ref<AvailabilityResponse | null>(null);
	const isLoading = ref(false);
	let currentId = "";

	async function load(evaluatorId: string) {
		if (!evaluatorId || evaluatorId === currentId) return;
		currentId = evaluatorId;
		isLoading.value = true;
		try {
			data.value = await $fetch<AvailabilityResponse>(`/api/evaluator/${evaluatorId}/availability`);
		} finally {
			isLoading.value = false;
		}
	}

	function reset() {
		data.value = null;
		currentId = "";
	}

	function nextOccurrenceOf(dow: DayOfWeek): Date {
		const target = DAY_INDEX[dow];
		const now = new Date();
		const diff = (target - now.getDay() + 7) % 7 || 7;
		const d = new Date(now);
		d.setDate(now.getDate() + diff);
		d.setHours(0, 0, 0, 0);
		return d;
	}

	function slotsForWeekday(dow: DayOfWeek): { date: Date; startMin: number }[] {
		if (!data.value) return [];
		const date = nextOccurrenceOf(dow);
		const dayBlocks = data.value.blocks.filter((b) => b.dayOfWeek === dow);
		const booked = new Set(
			data.value.bookedSlots
				.map((s) => new Date(s.scheduledDate))
				.filter((d) => d.toDateString() === date.toDateString())
				.map((d) => d.getHours() * 60 + d.getMinutes())
		);
		const out: { date: Date; startMin: number }[] = [];
		for (const b of dayBlocks) {
			for (let m = b.startMin; m + 60 <= b.endMin; m += 60) {
				if (booked.has(m)) continue;
				const slotDate = new Date(date);
				slotDate.setHours(Math.floor(m / 60), m % 60, 0, 0);
				out.push({ date: slotDate, startMin: m });
			}
		}
		return out;
	}

	function hasAnySlots(dow: DayOfWeek): boolean {
		return slotsForWeekday(dow).length > 0;
	}

	return { data, isLoading, load, reset, slotsForWeekday, hasAnySlots };
}
