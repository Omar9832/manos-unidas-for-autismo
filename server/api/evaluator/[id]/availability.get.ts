import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const evaluatorId = getRouterParam(event, "id");
	if (!evaluatorId) {
		throw createError({
			statusCode: 400,
			statusMessage: "Missing evaluator id",
		});
	}

	const blocks = await prisma.evaluatorAvailability.findMany({
		where: { evaluatorId },
		orderBy: [{ dayOfWeek: "asc" }, { startMin: "asc" }],
	});

	const now = new Date();
	const bookedSlots = await prisma.appointmentRequest.findMany({
		where: {
			evaluatorId,
			scheduledDate: { not: null, gte: now },
		},
		select: { scheduledDate: true },
	});

	const unavailabilities = await prisma.evaluatorUnavailability.findMany({
		where: {
			evaluatorId,
			date: { gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) },
		},
		orderBy: { date: "asc" },
	});

	return { blocks, bookedSlots, unavailabilities };
});
