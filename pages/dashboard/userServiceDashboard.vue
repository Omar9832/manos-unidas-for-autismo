<template>
	<DashboardButtonGrid :buttons="userServiceButtons" />
</template>

<script lang="ts" setup>
import { Calendar, Users, FileText } from "lucide-vue-next";

useDashboardGuard("USER_SERVICE");

const userServiceButtons = [
	{
		path: { name: "admin-scheduleView" },
		icon: Calendar,
		label: "Schedule",
	},
	{
		path: { name: "patient-patientSearch" },
		icon: Users,
		label: "View Patients",
	},
	{
		path: "/viewContactForms",
		icon: FileText,
		label: "View New Contact Forms",
	},
];
</script>
