<template>
	<section class="mt-6 rounded border p-4">
		<div class="mb-2 flex items-center justify-between">
			<h2 class="text-xl font-semibold">{{ $t("Therapy Notes") }}</h2>
		</div>

		<div v-if="!notes.length" class="text-sm text-gray-500">
			{{ $t("No therapy notes recorded yet.") }}
		</div>

		<div
			v-for="note in notes"
			:key="note.id"
			class="mt-3 rounded border p-3"
		>
			<!-- Header row -->
			<div class="flex items-center justify-between">
				<div>
					<div class="font-semibold">
						{{ $t("Created") }}: {{ formatDate(note.createdAt) }}
					</div>

					<div
						v-if="note.updatedAt !== note.createdAt"
						class="text-xs text-gray-500"
					>
						{{ $t("Updated") }}: {{ formatDate(note.updatedAt) }}
					</div>
					<div class="text-sm text-gray-600">
						{{
							$t(
								therapyTypes[String(note.therapyType)] ||
									String(note.therapyType)
							)
						}}
					</div>
				</div>

				<div class="space-x-2 text-sm">
					<button
						class="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
						@click="$emit('open-note', note)"
					>
						{{ $t("Open") }}
					</button>
					<button
						class="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
						@click="$emit('edit-note', note)"
					>
						{{ $t("Edit") }}
					</button>
				</div>
			</div>
		</div>
	</section>
</template>

<script setup lang="ts">
import { therapyTypes } from "~/composables/therapy/therapyData";
import type { TherapyNote } from "~/types/formTypes";

defineProps<{
	notes: TherapyNote[];
}>();

defineEmits<{
	"open-note": [note: TherapyNote];
	"edit-note": [note: TherapyNote];
}>();
</script>
