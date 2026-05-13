<template>
	<div>
		<button
			type="button"
			class="mb-4 ml-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
			@click="$router.back()"
		>
			← Back
		</button>
		<DashboardButtonGrid :buttons="therapistButtons" />
	</div>
</template>
<script lang="ts" setup>
import { Calendar, Clock, Users } from "lucide-vue-next";
import { useDashboardGuard } from "~/composables/auth/useDashboardGuard";

useDashboardGuard("THERAPIST");

const therapistButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "VIEW SCHEDULE",
	},
	{
		path: "/myTherapistAppointments",
		icon: Calendar,
		label: "MY APPOINTMENTS",
	},
	{
		path: "/therapistAvailability",
		icon: Clock,
		label: "MY AVAILABILITY",
	},
	{
		path: { name: "patient-patientSearch" },
		icon: Users,
		label: "VIEW PATIENTS",
	},
];
</script>
