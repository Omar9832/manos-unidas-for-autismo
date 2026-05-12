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

	return { blocks, bookedSlots };
});
