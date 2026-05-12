type Therapist = {
	id: string;
	fName: string;
	lName: string;
};

export function useTherapists() {
	const therapists = useState<Therapist[]>("therapists", () => []);
	const isLoading = useState<boolean>("therapists-loading", () => false);

	async function loadTherapists() {
		if (therapists.value.length || isLoading.value) return;
		isLoading.value = true;
		try {
			therapists.value = await $fetch<Therapist[]>("/api/session/therapists");
		} finally {
			isLoading.value = false;
		}
	}

	return { therapists, isLoading, loadTherapists };
}
