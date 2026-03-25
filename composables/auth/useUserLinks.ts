import { AccessPermission as AP } from "~/types/permissions";

type Route = {
	to: string;
	params?: {
		id: string;
	};
	label: string;
};

export function useUserLinks() {
	const { userId, access } = useAuthState();

	const userLinks = computed(() => {
		const legalRoutes: Route[] = [];
		const val = access.value;

		// protect against undefined access throwind error
		if (!val) {
			return legalRoutes;
		}
		// add relevant links
		if (val[AP.USER]) {
			legalRoutes.push({ to: "admin-scheduleView", label: "Schedule" });
		}
		if (val[AP.PATIENT]) {
			if (userId.value)
				legalRoutes.push({
					to: "myProfile-id",
					params: { id: userId.value },
					label: "View Profile",
				});
		}
		if (val[AP.PARENT]) {
			legalRoutes.push({
				to: "childSearch",
				label: "View Children Profiles",
			});
		}
		if (val[AP.STAFF]) {
			legalRoutes.push({
				to: "patient-patientSearch",
				label: "View Patients",
			});
			legalRoutes.push({
				to: "patient-viewContactForms",
				label: "View New Contact Forms",
			});
		}
		if (val[AP.ADMIN]) {
			legalRoutes.push({
				to: "admin-employeeSearch",
				label: "Employees",
			});
		}
		return legalRoutes;
	});

	return { userLinks };
}
