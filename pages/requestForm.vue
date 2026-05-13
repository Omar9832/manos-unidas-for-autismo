<template>
	<div v-if="loggedin" class="mt-[50px] flex justify-center p-5">
		<div class="h-[1150px] w-full max-w-4xl">
			<button type="button" class="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900" @click="$router.back()">← Back</button>
			<div class="flex justify-center">
				<h1 class="mb-[30px] text-[40px]">Request Appointment Form</h1>
			</div>
			<h1 class="text-[30px]">What service do you want to schedule?</h1>
			<div class="mt-[20px] mb-[20px] flex flex-col gap-y-[20px]">
				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) => {
								return toggleService(
									'First interview',
									(e.target as HTMLInputElement).checked
								)
							}
						"
					/>
					First interview (Entrevista inicial)
				</div>
				<div class="flex flex-row gap-x-[10px]">
					<text class="text-[20px]">
						Recurrent therapies (Terapias recurrentes):
					</text>
				</div>

				<div class="mb-[20px] ml-[40px] flex flex-col gap-y-[20px]">
					<div class="flex flex-row gap-x-[10px]">
						<input
							:disabled="firstInterview"
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Early intention',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Early Intervention (Intervención temprana)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Behavior therapy',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Behavior Therapy (Terapia conductual)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Occupational therapy',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Occupational Therapy (Terapia ocupacional)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Lanuguage therapy',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Language Therapy (Terapia del lenguaje)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Learning therapy',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Learning Therapy (Terapia de aprendizaje)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Independent living training service',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Independent Living Training Service (Entrenamiento para
						la vida independiente)
					</div>

					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							@change="
								(e) =>
									toggleService(
										'Social skills therapy',
										(e.target as HTMLInputElement).checked
									)
							"
						/>
						Social Skills Therapy (Terapia de habilidades sociales)
					</div>
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Evaluation appointment',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Evaluation appointment (Cita de evaluación)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Diagnostic tests',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Diagnostic Tests application (Aplicación de pruebas
					diagnósticas)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Delivery diagnostic report',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Delivery of diagnostic test report (Entrega de informe de
					pruebas diagnósticas)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Therapy program evaluation',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Therapy Program Evaluation (Evaluación de Programa
					terapéutico)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Psychological consultation',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Psychological consultation (Consulta psicológica)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Sexuality consultation',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Sexuality Consultation for Young People with ASD (Consulta
					Sexualidad para Jóvenes con TEA)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						@change="
							(e) =>
								toggleService(
									'Other',
									(e.target as HTMLInputElement).checked
								)
						"
					/>
					Other (we are planning to add other services like family
					therapy, and so on)
				</div>
			</div>

			<div class="flex justify-center">
				<button
					@click.prevent="sendRequest"
					class="text-bold-600 mt-[50px] h-[50px] w-[150px] border-2 border-black bg-red-500 text-[20px] hover:bg-red-400 active:bg-red-300"
				>
					Send Request
				</button>
			</div>
			<p class="mt-[50px] text-center text-[16px] font-bold">
				Once your request has been received, our team will review it and
				get in touch with you to continue with the process.
			</p>

			<p class="mt-[5px] text-center text-[16px] font-bold">
				If you have any inconvenience filling out this form, you can
				contact us at
				<a
					href="tel:+18499251246"
					class="text-blue-500 hover:text-red-500"
				>
					(849) 925-1246 </a
				>. This form is for exclusive use by the Foundation's clients
				and your information will be treated with strict
				confidentiality.
			</p>
		</div>
	</div>

	<div v-else class="mt-[50px] flex justify-center p-5">
		<div class="h-[1500px] w-full max-w-4xl">
			<div class="flex justify-center">
				<h1 class="mb-[30px] text-[40px]">Request Appointment Form</h1>
			</div>
			<h1 class="text-[30px]">What service do you want to schedule?</h1>

			<div class="mt-[20px] mb-[20px] flex flex-col gap-y-[20px]">
				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="First interview"
						v-model="services"
					/>
					First interview (entrevista inicial)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<text class="text-[20px]">
						Recurrent therapies (Terapias recurrentes):
					</text>
				</div>

				<div class="mb-[20px] ml-[40px] flex flex-col gap-y-[20px]">
					<div class="flex flex-row gap-x-[10px]">
						<input
						
							type="checkbox"
							value="Early intervention"
							v-model="services"
							:disabled="firstInterview"
						/>
						Early Intervention (Intervención temprana)
					</div>

					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Behavior therapy"
							v-model="services"
							:disabled="firstInterview"
						/>
						Behavior Therapy (Terapia conductual)
					</div>

					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Occupational therapy"
							v-model="services"
							:disabled="firstInterview"
						/>
						Occupational Therapy (Terapia ocupacional)
					</div>

					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Lanugaue therapy"
							v-model="services"
							:disabled="firstInterview"
						/>
						Language Therapy (Terapia del lenguaje)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Learning therapy"
							v-model="services"
							:disabled="firstInterview"
						/>
						Learning Therapy (Terapia de aprendizaje)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Independent living training service"
							v-model="services"
							:disabled="firstInterview"
						/>
						Independent Living Training Service (Entrenamiento para
						la vida independiente)
					</div>
					<div class="flex flex-row gap-x-[10px]">
						<input
							type="checkbox"
							value="Social skills therapy"
							v-model="services"
							:disabled="firstInterview"
						/>
						Social Skills Therapy (Terapia de habilidades sociales)
					</div>
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Evaluation appointment"
						v-model="services"
						:disabled="firstInterview"
					/>
					Evaluation appointment (Cita de evaluación)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Diagnostic tests"
						v-model="services"
						:disabled="firstInterview"
					/>
					Diagnostic Tests application (Aplicación de pruebas
					diagnósticas)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Delivery diagnostic report"
						v-model="services"
						:disabled="firstInterview"
					/>
					Delivery of diagnostic test report (Entrega de informe de
					pruebas diagnósticas)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Therapy program evaluation"
						v-model="services"
						:disabled="firstInterview"
					/>
					Therapy Program Evaluation (Evaluación de Programa
					terapéutico)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Psychological consultation"
						v-model="services"
						:disabled="firstInterview"
					/>
					Psychological consultation (Consulta psicológica)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input
						type="checkbox"
						value="Sexuality consultation"
						v-model="services"
						:disabled="firstInterview"
					/>
					Sexuality Consultation for Young People with ASD (Consulta
					Sexualidad para Jóvenes con TEA)
				</div>

				<div class="flex flex-row gap-x-[10px]">
					<input type="checkbox" value="Other" v-model="services" :disabled="firstInterview" />
					Other (we are planning to add other services like family
					therapy, and so on)
				</div>
				<p
					v-if="errors.services"
					class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
				>
					{{ errors.services }}
				</p>
			</div>

			<!-- FORM (UNCHANGED) -->
			<div class="mt-[70px] grid grid-cols-3 gap-9">
				<div class="flex flex-col">
					<label class="text-lg font-medium"
						>First name: <span class="text-red-500">*</span></label
					>
					<input
						v-model="firstName"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.firstName"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.firstName }}
					</p>
				</div>

				<div class="flex flex-col">
					<label class="text-lg font-medium">Middle name:</label>
					<input
						v-model="middleName"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>

				<div class="flex flex-col">
					<label class="text-lg font-medium"
						>Last name: <span class="text-red-500">*</span></label
					>
					<input
						v-model="lastName"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.lastName"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.lastName }}
					</p>
				</div>

				<div class="col-span-3 flex flex-col">
					<label class="text-lg font-medium"
						>Email: <span class="text-red-500">*</span></label
					>
					<input
						v-model="email"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.email"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.email }}
					</p>
				</div>
			</div>

			<div class="mt-[35px] grid grid-cols-3 gap-9">
				<div class="flex flex-col">
					<label class="text-lg font-medium"
						>Phone: <span class="text-red-500">*</span></label
					>
					<input
						v-model="phone"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.phone"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.phone }}
					</p>
				</div>

				<div class="flex flex-col">
					<label class="text-lg font-medium"
						>Whatsapp: <span class="text-red-500">*</span></label
					>
					<input
						v-model="whatsApp"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.whatsApp"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.whatsApp }}
					</p>
				</div>

				<div class="flex flex-col">
					<label class="text-lg font-medium"
						>ID number: <span class="text-red-500">*</span></label
					>
					<input
						v-model="domRepId"
						class="input h-[40px] w-full rounded-md border border-gray-300 p-2 text-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<p
						v-if="errors.domRepId"
						class="mr-[20px] h-[40px] w-[250px] rounded-md p-2 text-[18px] text-red-500"
					>
						{{ errors.domRepId }}
					</p>
				</div>
			</div>

			<div class="flex justify-center">
				<button
					@click.prevent="sendRequest"
					class="text-bold-600 mt-[50px] h-[50px] w-[150px] border-2 border-black bg-red-500 text-[20px] hover:bg-red-400 active:bg-red-300"
				>
					Send Request
				</button>
			</div>

			<p class="mt-[50px] text-center text-[16px] font-bold">
				Once your request has been received, our team will review it and
				get in touch with you to continue with the process.
			</p>

			<p class="mt-[5px] text-center text-[16px] font-bold">
				If you have any inconvenience filling out this form, you can
				contact us at
				<a
					href="tel:+18499251246"
					class="text-blue-500 hover:text-red-500"
				>
					(849) 925-1246 </a
				>. This form is for exclusive use by the Foundation's clients
				and your information will be treated with strict
				confidentiality.
			</p>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useState, useRouter, useFetch } from "nuxt/app";
import { computed } from 'vue'

const userId = useState("userId");
const loggedin = useState("loggedin");
const firstInterview = computed(() => services.value.includes("First interview"));

const firstName = ref("");
const middleName = ref("");
const lastName = ref("");
const email = ref("");
const phone = ref("");
const domRepId = ref("");
const whatsApp = ref("");
const services = ref<string[]>([]);

function toggleService(service: string, checked: boolean) {
	if (checked) services.value.push(service);
	else services.value = services.value.filter((s) => s !== service);
}
const errors = reactive({
	firstName: "",
	middleName: "",
	lastName: "",
	email: "",
	phone: "",
	whatsApp: "",
	domRepId: "",
	services: "",
});

const router = useRouter();

async function sendRequest() {
	errors.firstName = "";
	errors.lastName = "";
	errors.middleName = "";
	errors.email = "";
	errors.phone = "";
	errors.whatsApp = "";
	errors.domRepId = "";
	errors.services = "";

	if (services.value.length == 0) {
		errors.services = "You must pick at least one";
		return;
	} else {
		errors.services = "";
	}

	if (!loggedin.value) {
		if (firstName.value == "") {
			errors.firstName = "Please fill out this field!";
			return;
		} else {
			errors.firstName = "";
		}
		if (lastName.value == "") {
			errors.lastName = "Please fill out this field!";
			return;
		} else {
			errors.lastName = "";
		}

		if (email.value == "") {
			errors.email = "Please fill out this field!";
			return;
		} else {
			errors.email = "";
		}
		if (phone.value == "") {
			errors.phone = "Please fill out this field!";
			return;
		} else {
			errors.phone = "";
		}
		if (whatsApp.value == "") {
			errors.whatsApp = "Please fill out this field!";
			return;
		} else {
			errors.whatsApp = "";
		}

		if (domRepId.value == "") {
			errors.domRepId = "Please fill out this field!";
			return;
		} else {
			errors.domRepId = "";
		}

		if (
			!(
				email.value.endsWith("@email.com") ||
				email.value.endsWith("@gmail.com") ||
				email.value.endsWith("@hotmail.com") ||
				email.value.endsWith("@yahoo.com")
			)
		) {
			errors.email = "Not a valid email";
			return;
		} else {
			errors.email = "";
		}
		if (phone.value.length != 10) {
			errors.phone = "Not a valid phone";
			return;
		}

		for (let i = 0; i < phone.value.length; i++) {
			if (!Number.isInteger(Number(phone.value[i]))) {
				errors.phone = "Not a valid phone";
				return;
			}
		}
		errors.phone = ""; // after loop

		if (whatsApp.value.length != 10) {
			errors.whatsApp = "Not a valid WhatsApp number";
			return;
		}

		for (let i = 0; i < whatsApp.value.length; i++) {
			if (!Number.isInteger(Number(whatsApp.value[i]))) {
				errors.whatsApp = "Not a valid WhatsApp number";
				return;
			}
		}
		errors.whatsApp = "";

		if (!validateId(domRepId.value)) {
			errors.domRepId = "Not a valid Dominican ID";
			return;
		} else {
			errors.domRepId = "";
		}
		console.log("reached try loop")
		try {
			const res = await useFetch("/api/sendRequest/form", {
				method: "POST",
				body: {
					firstName: firstName.value,
					middleName: middleName.value,
					lastName: lastName.value,
					email: email.value,
					phone: phone.value,
					whatsApp: whatsApp.value,
					domRepId: domRepId.value,
					services: services.value,
				},
			});

			if (res.status.value == "success") {
				alert("Request sent successfully!");
			} else {
				alert("Failed to send request.");
			}
		} catch (err) {
			console.error(err);
			alert("Error sending request.");
		}

		router.push("/login");
	} else {
		try {
			const res = await useFetch("/api/sendRequest/form", {
				method: "POST",
				body: {
					services: services.value.length ? services.value : [],
					userId: userId.value,
				},
			});

			if (res.status.value == "success") {
				alert("Request sent successfully!");
			} else {
				alert("Failed to send request.");
			}
		} catch (err) {
			console.error(err);
			alert("Error sending request.");
			console.log("userId at send time:", JSON.stringify(userId.value));
		}

		router.push("/patientDashboard");
	}
}

function validateId(id: string): boolean {
	// Remove dashes and whitespace
	const cleanId = id.replace(/[-\s]/g, "");

	// Must be exactly 11 digits
	if (!/^\d{11}$/.test(cleanId)) return false;

	const digits: number[] = cleanId.split("").map((d) => Number(d));
	const weights: number[] = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2]; // first 10 digits

	if (digits.length !== 11) return false; // extra safety
	if (weights.length !== 10) return false;

	let sum = 0;

	for (let i = 0; i < 10; i++) {
		const digit = digits[i];
		const weight = weights[i];

		if (digit === undefined || weight === undefined) return false; // safety check

		let prod = digit * weight;
		if (prod > 9) prod = Math.floor(prod / 10) + (prod % 10); // sum digits if >9
		sum += prod;
	}

	const checkDigit = (10 - (sum % 10)) % 10;

	return checkDigit === digits[10];
}
</script>
