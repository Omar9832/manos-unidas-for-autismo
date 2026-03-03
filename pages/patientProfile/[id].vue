<template>
	<div class="font-sc-encode p-4">
		<!-- Dashboard Header -->
		<div class="mb-4 flex flex-row items-center">
			<h1 class="font-cormorant-garamond text-nowrap text-3xl font-bold">
				User Profile
			</h1>
			<!-- Edit Profile Button -->
			<div class="w-full"></div>
			<button
				v-if="access[AccessPermission.PATIENT]"
				class="btn text-nowrap hover:cursor-pointer"
				@click="openEditModal"
			>
				Edit Profile
			</button>

			<!-- Therapist Recommendations Button -->
			<button
				v-if="access[AccessPermission.PATIENT]"
				class="ml-2 rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
				@click="openRecommendationsModal"
			>
				Therapist Recommendations
			</button>

			<button
				v-if="access[AccessPermission.THERAPIST]"
				class="btn text-nowrap hover:cursor-pointer"
				@click="openNewTherapyNote"
			>
				Write Therapy Notes
			</button>
		</div>

		<!-- Patient / Parent Section -->
		<section class="mb-6 rounded border p-4">
			<h2 class="mb-2 text-xl font-semibold">Profile Details</h2>

			<p class="mb-2">
				<strong>User's full name:</strong>
				{{ profile.fName }} {{ profile.mInit }} {{ profile.lName }}
			</p>

			<p class="mb-2">
				<strong>User's age:</strong>
				{{ age || "-" }}
			</p>

			<p class="mb-2">
				<strong>Date of birth:</strong>
				{{
					profile?.NonEmployee?.dob
						? new Date(profile.NonEmployee.dob).toDateString()
						: "-"
				}}
			</p>

			<p class="mb-2">
				<strong>Diagnosis:</strong>
				{{ profile?.NonEmployee?.Patient?.diagnosis || "—" }}
			</p>

			<p class="mb-2">
				<strong>Record number:</strong>
				{{ profile?.NonEmployee?.Patient?.recordNumber || "—" }}
			</p>

			<p class="mb-2">
				<strong>Sex:</strong>
				{{ profile?.NonEmployee?.gender || "—" }}
			</p>

			<p class="mb-2">
				<strong>Medication:</strong>
				{{ profile?.NonEmployee?.Patient?.medication || "—" }}
			</p>

			<p class="mb-2">
				<strong>Allergies:</strong>
				{{ profile?.NonEmployee?.Patient?.allergies || "—" }}
			</p>

			<p class="mb-2">
				<strong>Diet:</strong>
				{{ profile?.NonEmployee?.Patient?.diet || "—" }}
			</p>

			<p class="mb-2">
				<strong>Parent/Guardian's name:</strong>
				{{ profile?.NonEmployee?.Patient?.parentName || "—" }}
			</p>

			<!-- Keep the existing contact + address block for non-therapists -->
			<div v-if="!access[AccessPermission.THERAPIST]">
				<p class="mb-2"><strong>Email:</strong> {{ profile.email }}</p>
				<p class="mb-2"><strong>Phone:</strong> {{ profile.phone }}</p>
				<p class="mb-2">
					<strong>What's App:</strong> {{ profile.whatsApp }}
				</p>
				<p class="mb-2">
					<strong>Contact Preference:</strong>
					{{ profile.contactPref }}
				</p>
				<div class="mb-2 mt-8">
					<strong>Address:</strong>
					<div class="pl-12">
						<div v-if="profile?.NonEmployee?.buildingNum">
							{{ profile?.NonEmployee?.streetNum }}
							{{ profile?.NonEmployee?.streetName }},
							{{ profile?.NonEmployee?.buildingNum }}
						</div>
						<div v-else>
							{{ profile?.NonEmployee?.streetNum }}
							{{ profile?.NonEmployee?.streetName }}
							{{ profile?.NonEmployee?.buildingNum }}
						</div>
						<div>
							{{ profile?.NonEmployee?.PostCodeCity?.city }},
							{{ profile?.NonEmployee?.postCode }}
						</div>
					</div>
				</div>
			</div>

			<p class="mb-2 mt-8">
				<strong>Diagnosed?</strong>
				{{ profile?.NonEmployee?.Patient?.diagnosed }}
			</p>
			<p v-if="!access[AccessPermission.THERAPIST]" class="mb-2">
				<strong>All Sessions Paid?</strong>
				{{ paid }}
			</p>
		</section>

		<!-- Therapy Notes history – visible only to therapists -->
		<section
			v-if="access[AccessPermission.THERAPIST]"
			class="mt-6 rounded border p-4"
		>
			<div class="mb-2 flex items-center justify-between">
				<h2 class="text-xl font-semibold">Therapy Notes</h2>
			</div>

			<div v-if="!therapyNotes.length" class="text-sm text-gray-500">
				No therapy notes recorded yet.
			</div>

			<div
				v-for="note in therapyNotes"
				:key="note.id"
				class="mt-3 rounded border p-3"
			>
				<!-- Header row -->
				<div class="flex items-center justify-between">
					<div>
						<div class="font-semibold">
							Created: {{ formatDate(note.createdAt as string) }}
						</div>

						<div
							v-if="note.updatedAt !== note.createdAt"
							class="text-xs text-gray-500"
						>
							Updated: {{ formatDate(note.updatedAt as string) }}
						</div>
						<div class="text-sm text-gray-600">
							{{
								therapyTypes[String(note.therapyType)] ||
								String(note.therapyType)
							}}
						</div>
					</div>

					<div class="space-x-2 text-sm">
						<button
							class="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
							@click="openViewTherapyNote(note as TherapyNote)"
						>
							Open
						</button>
						<button
							class="rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
							@click="openEditTherapyNote(note as TherapyNote)"
						>
							Edit
						</button>
					</div>
				</div>
			</div>
		</section>

		<TherapistRecommendationsModal
			v-model="showRecommendationsModal"
			:recommendations="recommendations"
			@view-recommendation="viewRecommendation"
		/>

		<EditProfileModal
			v-model="showEditModal"
			:profile="profile"
			@save="handleEditProfileSave"
		/>

		<ProgressReportModal
			v-model="showProgressReportModal"
			:patient-id="uId"
			:editing-note="editingNote || undefined"
			@save="handleProgressReportSave"
			@add-question="addQuestion"
		/>

		<ViewTherapyNoteModal v-model="showViewNoteModal" :note="activeNote" />
	</div>
</template>

<script setup lang="ts">
import { ref, useCookie, useRoute } from "#imports";
import { AccessPermission } from "~/types/permissions";
import { $fetch } from "ofetch";
import { therapyTypes } from "~/composables/therapy/therapyData";

import EditProfileModal from "~/components/EditProfileModal.vue";
import TherapistRecommendationsModal from "~/components/TherapistRecommendationsModal.vue";
import ProgressReportModal from "~/components/ProgressReportModal.vue";
import ViewTherapyNoteModal from "~/components/ViewTherapyNoteModal.vue";
import { usePatientProfile } from "~/composables/patient/usePatientProfile";
import { useTherapyNotes } from "~/composables/therapy/useTherapyNotes";
import { useTherapyNoteForm } from "~/composables/therapy/useTherapyNoteForm";

interface EditProfileFormData {
	fName: string;
	mInit: string;
	lName: string;
	dob: string;
	gender: string;
	email: string;
	phone: string;
	whatsApp: string;
	contactPref: string;
	address: string;
	buildNum: string | number;
	city: string;
	postCode: string;
}

interface ProgressReportFormData {
	selectedTherapy: string;
	selectedObjectives: string[];
	objectiveDetails: Record<string, string>;
	customGoals: Array<{ id: number; label: string; details: string }>;
	objectivesDate: string;
	reinforcersUsed: string;
	reinforcersDate: string;
	familyRecommendations: string;
	familyRecommendationsDate: string;
	groupRecommendationParents: string;
	goalsAchieved: string;
	goalsAchievedDate: string;
	progressNotes: string;
	progressNotesDate: string;
	nextSessionObjectives: string;
	nextSessionObjectivesDate: string;
	incidents: string;
	incidentsDate: string;
	generalObservations: string;
	generalObservationsDate: string;
}

const accessCookie = useCookie("AccessPermission");

const access = computed(() => {
	if (!accessCookie.value) return {};
	// Only parse if it's a string
	if (typeof accessCookie.value === "string") {
		try {
			return JSON.parse(accessCookie.value);
		} catch {
			// fallback if invalid JSON
			return {};
		}
	}
	// already an object
	return accessCookie.value;
});

// Removed inline therapyTypes and objectivesByTherapy - now imported from composable

//Therapist Recommendations Modal
interface Recommendation {
	id: string;
	familyRecommendations: string;
	familyRecommendationsDate: string;
}
const showRecommendationsModal = ref(false);
const recommendations = ref<Recommendation[]>([]);

function openRecommendationsModal() {
	recommendations.value = therapyNotes.value
		.filter((note) => note.familyRecommendations)
		.sort(
			(a, b) =>
				new Date(
					(b.familyRecommendationsDate || "") as string
				).getTime() -
				new Date(
					(a.familyRecommendationsDate || "") as string
				).getTime()
		)
		.map((note) => ({
			id: String(note.id),
			familyRecommendations: (note.familyRecommendations || "") as string,
			familyRecommendationsDate: (note.familyRecommendationsDate ||
				"") as string,
		}));

	showRecommendationsModal.value = true;
}

function viewRecommendation(note: Recommendation) {
	// Find the full note from therapyNotes
	const fullNote = therapyNotes.value.find((n) => String(n.id) === note.id);
	if (fullNote) {
		openViewTherapyNote(fullNote as TherapyNote);
	}
	showRecommendationsModal.value = false;
}

const route = useRoute();
const uId = route.params.id as string;

// Use composables for profile and therapy notes
const { profile, getProfile, paid, age } = usePatientProfile(uId);
const {
	therapyNotes,
	loadTherapyNotes,
	editingNoteId,
	editingNote,
	openNewTherapyNote: openNewNote,
	openEditTherapyNote: openEditNote,
} = useTherapyNotes(uId);
const { saveTherapyNote } = useTherapyNoteForm();

// Initialize data
getProfile();
loadTherapyNotes();

// Modal control flags
const showEditModal = ref(false);
const showProgressReportModal = ref(false);
const showViewNoteModal = ref(false);
interface TherapyNote {
	id: number;
	createdAt: string;
	updatedAt?: string;
	therapyType: string;
	objectives?: Array<{
		id: number;
		goalLabel: string;
		details?: string;
	}>;
	objectivesDate?: string;
	otherTherapies?: string;
	reinforcersUsed?: string;
	reinforcersDate?: string;
	familyRecommendations?: string;
	familyRecommendationsDate?: string;
	groupRecommendationParents?: string;
	goalsAchieved?: string;
	goalsAchievedDate?: string;
	progressNotes?: string;
	progressNotesDate?: string;
	nextSessionObjectives?: string;
	nextSessionsObjectivesDate?: string;
	incidents?: string;
	incidentsDate?: string;
	generalObservations?: string;
	generalObservationsDate?: string;
	[key: string]: unknown;
}

const activeNote = ref<TherapyNote | null>(null);

// Methods to open/close modals.
function openEditModal() {
	showEditModal.value = true;
}

function addQuestion() {
	// Placeholder for add question functionality
	console.log("Add question clicked");
}

// Update the profile data from the edit form.
async function handleEditProfileSave(formData: EditProfileFormData) {
	const addressParts = formData.address.split(" ");
	const streetNum = addressParts[0] ? Number(addressParts[0]) : 0;
	const streetName = addressParts.slice(1).join(" ");

	await $fetch("/api/profile/patient", {
		method: "Put",
		body: {
			id: uId,
			fName: formData.fName,
			mInit: formData.mInit || "",
			lName: formData.lName,
			gender: formData.gender,
			dob: new Date(formData.dob).toISOString(),
			streetName: streetName,
			streetNum: streetNum,
			buildingNum: formData.buildNum,
			postcode: formData.postCode,
			identification: profile.value?.NonEmployee?.Patient?.identification,
			city: formData.city,
			contactPref: formData.contactPref,
			email: formData.email,
			phone: formData.phone,
			whatsapp: formData.whatsApp,
			isDiagnosed: profile.value?.NonEmployee?.Patient?.diagnosed,
		},
	});
	await getProfile();
	showEditModal.value = false;
}

async function handleProgressReportSave(formData: ProgressReportFormData) {
	const result = await saveTherapyNote(
		formData,
		uId,
		editingNoteId.value,
		async () => {
			await loadTherapyNotes();
		}
	);

	if (result.success) {
		showProgressReportModal.value = false;
		editingNoteId.value = null;
	} else {
		alert("Could not save therapy note: " + result.error);
	}
}

function formatDate(value?: string | Date | null) {
	if (!value) return "No date";
	const d = new Date(value);
	if (isNaN(d.getTime())) return "No date";

	return d.toLocaleString("en-US", {
		year: "numeric",
		month: "short",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hour12: true,
	});
}

// Close view note modal when it's updated
watch(showViewNoteModal, (newVal) => {
	if (!newVal) {
		activeNote.value = null;
	}
});

function openNewTherapyNote() {
	openNewNote();
	showProgressReportModal.value = true;
}

function openEditTherapyNote(note: TherapyNote) {
	openEditNote(note);
	showProgressReportModal.value = true;
}

function openViewTherapyNote(note: TherapyNote) {
	activeNote.value = note;
	showViewNoteModal.value = true;
}
</script>
