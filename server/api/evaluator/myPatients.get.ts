import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const userId = cookies.userId;
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	const appointmentRequests = await prisma.appointmentRequest.findMany({
		where: { evaluatorId: userId },
		distinct: ["patientId"],
		select: {
			patientId: true,
		},
	});

	const patientIds = appointmentRequests
		.map((ar) => ar.patientId)
		.filter((id) => id !== null);

	if (patientIds.length === 0) {
		return [];
	}

	return await prisma.patient.findMany({
		where: { id: { in: patientIds } },
		select: {
			id: true,
			identification: true,
			diagnosed: true,
			User: {
				select: {
					dob: true,
					gender: true,
				},
			},
		},
		orderBy: { id: "asc" },
	});
});
