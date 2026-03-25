import { AccessPermission as AP } from "~/types/permissions";
import { useLocalePath } from "#imports";

export function useDashboardNavigation() {
	// If logged in, go to appropriate dashboard, otherwise go to landing page
	function dashboardNavigation() {
		const { userId, access } = useAuthState();
		const val = access.value;
		const localePath = useLocalePath();

		if (!userId.value || !val) {
			return navigateTo(localePath("index"));
		}

		if (val[AP.ADMIN]) return navigateTo({ name: "dashboard-admin" });
		if (val[AP.USER_SERVICE])
			return navigateTo({ name: "dashboard-userServiceDashboard" });
		if (val[AP.PARENT])
			return navigateTo({ name: "dashboard-parentDashboard" });
		if (val[AP.PATIENT])
			return navigateTo({ name: "dashboard-patientDashboard" });
		if (val[AP.THERAPIST])
			return navigateTo({ name: "dashboard-therapistDashboard" });

		return navigateTo({ name: "dashboard-dashboard" });
	}

	return { dashboardNavigation };
}
