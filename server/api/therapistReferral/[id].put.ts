import { z } from "zod";
import { prisma } from "~/server/utils/prisma";

const bodySchema = z.object({
	therapistId: z.string().uuid(),
	scheduledDate: z.string().datetime(),
});

export default defineEventHandler(async (event) => {
	const referralId = getRouterParam(event, "id");
	if (!referralId) {
		throw createError({
			statusCode: 400,
			statusMessage: "Missing referral id",
		});
	}

	const { therapistId, scheduledDate } = await validateBody(
		event,
		bodySchema
	);

	try {
		const referral = await prisma.therapistReferral.findUnique({
			where: { id: referralId },
		});

		if (!referral) {
			throw createError({
				statusCode: 404,
				statusMessage: "Referral not found",
			});
		}

		const therapistExists = await prisma.user.findUnique({
			where: { id: therapistId },
			select: { id: true },
		});

		if (!therapistExists) {
			throw createError({
				statusCode: 404,
				statusMessage: "Therapist not found",
			});
		}

		const sessionTypes = await prisma.sessionType.findMany({
			select: { id: true },
		});

		if (sessionTypes.length === 0) {
			throw createError({
				statusCode: 500,
				statusMessage: "No session types available",
			});
		}

		const typeId = sessionTypes[0].id;

		const result = await prisma.$transaction(async (tx) => {
			const updatedReferral = await tx.therapistReferral.update({
				where: { id: referralId },
				data: { therapistId },
			});

			const session = await tx.session.create({
				data: {
					typeId,
					therapistId,
					time: new Date(scheduledDate),
					duration: 60,
				},
			});

			await tx.sessionPatient.create({
				data: {
					sessionId: session.id,
					patientId: referral.patientId,
				},
			});

			return updatedReferral;
		});

		return result;
	} catch (e) {
		handlePrismaError(e);
	}
});
