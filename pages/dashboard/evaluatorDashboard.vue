<template>
	<DashboardButtonGrid :buttons="evaluatorButtons" />
</template>
<script lang="ts" setup>

import { Calendar, Clock, Users, FileText } from "lucide-vue-next";
useDashboardGuard("EVALUATOR");

const evaluatorButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "VIEW SCHEDULE",
	},
	{
		path: { name: "patient-patientSearch" },
		icon: Users,
		label: "VIEW PATIENTS",
	},

	{
        path: "/viewContactForms",
        icon: FileText,
        label: "VIEW NEW CONTACT FORMS",
    },
	{
		path: "/myAppointments",
		icon: Calendar,
		label: "MY APPOINTMENTS",
	},
	{
		path: "/evaluatorAvailability",
		icon: Clock,
		label: "SET AVAILABILITY",
	},

];
</script>