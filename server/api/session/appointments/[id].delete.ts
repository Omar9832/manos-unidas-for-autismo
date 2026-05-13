import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const id = getRouterParam(event, "id");
	if (!id) {
		throw createError({
			statusCode: 400,
			statusMessage: "Missing appointment request id.",
		});
	}

	try {
		await prisma.appointmentRequest.delete({ where: { id } });
		return { success: true };
	} catch (e) {
		handlePrismaError(e);
	}
});
