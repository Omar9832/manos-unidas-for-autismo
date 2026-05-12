<template>
	<div>
		<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900 ml-4" @click="$router.back()">← Back</button>
		<DashboardButtonGrid :buttons="userServiceButtons" />
	</div>
</template>

<script lang="ts" setup>
import { Calendar, Users, Plus, ClipboardCheck } from "lucide-vue-next";

useDashboardGuard("USER_SERVICE");

const userServiceButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "SCHEDULE",
	},
	{
		path: "/patientSearch",
		icon: Users,
		label: "VIEW PATIENTS",
	},
	{
		path: "/viewAppointmentRequests",
		icon: Plus,
		label: "VIEW APPOINTMENT REQUESTS",
	},
	{
		path: "/assignNeuroSpecialist",
		icon: ClipboardCheck,
		label: "ASSIGN NEURODEVELOPMENT SPECIALIST",
	},
];
</script>
