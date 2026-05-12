<template>
	<div>
		<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900 ml-4" @click="$router.back()">← Back</button>
		<DashboardButtonGrid :buttons="patientButtons" />
	</div>
</template>

<script lang="ts" setup>
import { Calendar, User } from "lucide-vue-next";
import { Clipboard } from "lucide-vue-next";

useDashboardGuard("PATIENT");
const { userId } = useAuthState();

const patientButtons = [
	{
		path: "/scheduleView",
		icon: Calendar,
		label: "SCHEDULE",
	},
	{
		path: { name: "myProfile-id", params: { id: userId.value } },
		icon: User,
		label: "VIEW PROFILE",
	},
	{
	path: { name: "requestForm" },
	icon: Clipboard,
	label: "REQUEST SERVICES",
     }
];
</script>
