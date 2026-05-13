import { z } from "zod";
import { prisma } from "~/server/utils/prisma";

const bodySchema = z.object({
	status: z.enum(["PENDING", "COMPLETED", "CANCELED"]),
});

export default defineEventHandler(async (event) => {
	const id = getRouterParam(event, "id");
	if (!id) {
		throw createError({ statusCode: 400, statusMessage: "Missing id" });
	}
	const { status } = await validateBody(event, bodySchema);

	try {
		return await prisma.appointmentRequest.update({
			where: { id },
			data: { status },
			select: { id: true, status: true },
		});
	} catch (e) {
		handlePrismaError(e);
	}
});
