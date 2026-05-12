import { z } from "zod";
import { prisma } from "~/server/utils/prisma";

const bodySchema = z
	.object({
		patientId: z.string().uuid().optional(),
		appointmentRequestId: z.string().uuid().optional(),
		therapyRecommendation: z.string(),
		therapistType: z.string(),
	})
	.refine((d) => d.patientId || d.appointmentRequestId, {
		message: "patientId or appointmentRequestId is required",
	});

const PLACEHOLDER_POSTCODE = 0;
const PLACEHOLDER_CITY = "Unknown";

async function ensurePatientFromAppointmentRequest(
	appointmentRequestId: string
): Promise<string> {
	const request = await prisma.appointmentRequest.findUnique({
		where: { id: appointmentRequestId },
	});
	if (!request) {
		throw createError({
			statusCode: 404,
			statusMessage: "Appointment request not found",
		});
	}
	if (request.patientId) return request.patientId;

	await prisma.postCodeCity.upsert({
		where: { postCode: PLACEHOLDER_POSTCODE },
		update: {},
		create: { postCode: PLACEHOLDER_POSTCODE, city: PLACEHOLDER_CITY },
	});

	const result = await prisma.$transaction(async (tx) => {
		let user = await tx.user.findFirst({
			where: { phone: request.phone },
			include: { NonEmployee: { include: { Patient: true } } },
		});

		if (!user) {
			user = await tx.user.create({
				data: {
					fName: request.firstName,
					mInit: request.middleName ?? null,
					lName: request.lastName,
					email: request.email || null,
					phone: request.phone,
					whatsApp: request.whatsApp || null,
				},
				include: { NonEmployee: { include: { Patient: true } } },
			});
		}

		if (!user.NonEmployee) {
			await tx.nonEmployee.create({
				data: {
					id: user.id,
					dob: new Date(0),
					gender: "OTHER",
					streetName: "",
					streetNum: 0,
					postCode: PLACEHOLDER_POSTCODE,
				},
			});
		}

		const existingPatient = await tx.patient.findUnique({
			where: { id: user.id },
		});
		if (!existingPatient) {
			const identification =
				request.domRepId && request.domRepId.trim().length > 0
					? request.domRepId
					: `pending-${user.id}`;
			await tx.patient.create({
				data: {
					id: user.id,
					identification,
					diagnosed: false,
				},
			});
		}

		await tx.appointmentRequest.update({
			where: { id: appointmentRequestId },
			data: { patientId: user.id },
		});

		return user.id;
	});

	return result;
}

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const evaluatorId = cookies.userId;
	if (!evaluatorId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	const body = await validateBody(event, bodySchema);

	const patientId =
		body.patientId ??
		(await ensurePatientFromAppointmentRequest(body.appointmentRequestId!));

	try {
		const referral = await prisma.therapistReferral.create({
			data: {
				patientId,
				evaluatorId,
				therapyRecommendation: body.therapyRecommendation,
				therapistType: body.therapistType,
			},
		});
		return referral;
	} catch (e) {
		handlePrismaError(e);
	}
});
