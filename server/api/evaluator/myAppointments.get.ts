import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const userId = cookies.userId;
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	return await prisma.appointmentRequest.findMany({
		where: { evaluatorId: userId, status: "PENDING" },
		select: {
			id: true,
			firstName: true,
			middleName: true,
			lastName: true,
			services: true,
			scheduledDate: true,
		},
		orderBy: [{ scheduledDate: "asc" }],
	});
});
