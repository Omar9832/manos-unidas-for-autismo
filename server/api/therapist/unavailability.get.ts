import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const userId = cookies.userId;
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	return await prisma.therapistUnavailability.findMany({
		where: { therapistId: userId },
		orderBy: { date: "asc" },
	});
});
