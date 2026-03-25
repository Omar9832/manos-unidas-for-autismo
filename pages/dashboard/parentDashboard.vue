<template>
	<DashboardButtonGrid :buttons="parentButtons" />
</template>
<script lang="ts" setup>
import { Calendar, User } from "lucide-vue-next";

useDashboardGuard("PARENT");

const parentButtons = [
	{
		path: { name: "admin-scheduleView" },
		icon: Calendar,
		label: "Schedule",
	},
	{
		path: { name: "childSearch" },
		icon: User,
		label: "View Children Profiles",
	},
];
</script>
