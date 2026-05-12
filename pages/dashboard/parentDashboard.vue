<template>
	<div>
		<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900 ml-4" @click="$router.back()">← Back</button>
		<DashboardButtonGrid :buttons="parentButtons" />
	</div>
</template>
<script lang="ts" setup>
import { Calendar, User } from "lucide-vue-next";

useDashboardGuard("PARENT");

const parentButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "SCHEDULE",
	},
	{
		path: { name: "childSearch" },
		icon: User,
		label: "VIEW CHILDREN'S PROFILES",
	},
];
</script>
