import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const therapistId = getRouterParam(event, "id");
	if (!therapistId) {
		throw createError({
			statusCode: 400,
			statusMessage: "Missing therapist id",
		});
	}

	const blocks = await prisma.therapistAvailability.findMany({
		where: { therapistId },
		orderBy: [{ dayOfWeek: "asc" }, { startMin: "asc" }],
	});

	const now = new Date();
	const bookedSlots = await prisma.session.findMany({
		where: {
			therapistId,
			time: { gte: now },
		},
		select: { time: true },
	});

	const unavailabilities = await prisma.therapistUnavailability.findMany({
		where: {
			therapistId,
			date: {
				gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
			},
		},
		orderBy: { date: "asc" },
	});

	return { blocks, bookedSlots, unavailabilities };
});
