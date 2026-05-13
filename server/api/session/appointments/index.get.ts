import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async () => {
	return await prisma.appointmentRequest.findMany({
		where: { assigned: false },
	});
});
