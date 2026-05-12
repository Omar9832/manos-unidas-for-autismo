type Evaluator = {
	id: string;
	fName: string;
	mInit: string | null;
	lName: string;
};

export function useEvaluators() {
	const evaluators = useState<Evaluator[]>("evaluators", () => []);
	const isLoading = useState<boolean>("evaluators-loading", () => false);

	async function loadEvaluators() {
		if (evaluators.value.length || isLoading.value) return;
		isLoading.value = true;
		try {
			evaluators.value = await $fetch<Evaluator[]>("/api/evaluator");
		} finally {
			isLoading.value = false;
		}
	}

	return { evaluators, isLoading, loadEvaluators };
}
