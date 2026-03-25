<template>
	<div class="font-sc-encode p-4">
		<h1 class="font-cormorant-garamond text-2xl font-bold">
			{{ $t("Schedule") }}
		</h1>
	</div>
</template>

<script setup lang="ts">
useDashboardGuard("USER");
</script>
