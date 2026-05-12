type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI";

type Block = {
	id: string;
	therapistId: string;
	dayOfWeek: DayOfWeek;
	startMin: number;
	endMin: number;
};

type Unavailability = {
	id: string;
	date: string;
	startMin: number | null;
	endMin: number | null;
};

type AvailabilityResponse = {
	blocks: Block[];
	bookedSlots: { scheduledDate: string }[];
	unavailabilities?: Unavailability[];
};

const DAY_INDEX: Record<DayOfWeek, number> = { MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5 };

export function useTherapistAvailability() {
	const data = ref<AvailabilityResponse | null>(null);
	const isLoading = ref(false);
	let currentId = "";

	async function load(therapistId: string) {
		if (!therapistId || therapistId === currentId) return;
		currentId = therapistId;
		isLoading.value = true;
		try {
			data.value = await $fetch<AvailabilityResponse>(`/api/therapist/${therapistId}/availability`);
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

	function localDateKey(d: Date): string {
		const y = d.getFullYear();
		const mo = String(d.getMonth() + 1).padStart(2, "0");
		const da = String(d.getDate()).padStart(2, "0");
		return `${y}-${mo}-${da}`;
	}

	function slotsForWeekday(dow: DayOfWeek): { date: Date; startMin: number }[] {
		if (!data.value) return [];
		const date = nextOccurrenceOf(dow);
		const dayKey = localDateKey(date);
		const dayBlocks = data.value.blocks.filter((b) => b.dayOfWeek === dow);
		const booked = new Set(
			data.value.bookedSlots
				.map((s) => new Date(s.scheduledDate))
				.filter((d) => d.toDateString() === date.toDateString())
				.map((d) => d.getHours() * 60 + d.getMinutes())
		);
		const dayUnavailable = (data.value.unavailabilities ?? []).filter(
			(u) => localDateKey(new Date(u.date)) === dayKey
		);
		const isAllDayOff = dayUnavailable.some((u) => u.startMin === null || u.endMin === null);
		if (isAllDayOff) return [];
		const out: { date: Date; startMin: number }[] = [];
		for (const b of dayBlocks) {
			for (let m = b.startMin; m + 60 <= b.endMin; m += 60) {
				if (booked.has(m)) continue;
				const overlapsOff = dayUnavailable.some(
					(u) => u.startMin !== null && u.endMin !== null && m < u.endMin && m + 60 > u.startMin
				);
				if (overlapsOff) continue;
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
