<template>
	<div>
		<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900 ml-4" @click="$router.back()">← Back</button>
		<DashboardButtonGrid :buttons="adminButtons" />
	</div>
</template>

<script lang="ts" setup>
import { Calendar, Users, UserPlus } from "lucide-vue-next";

useDashboardGuard("ADMIN");

const adminButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "Schedule",
	},
	{
		path: "/employeeSearch",
		icon: Users,
		label: "View Employees",
	},
	{
		path: "/admin/createAccount",
		icon: UserPlus,
		label: "Create Account",
	},
];
</script>
