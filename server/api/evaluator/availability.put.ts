import { z } from "zod";
import { DayOfWeek } from "@prisma/client";
import { prisma } from "~/server/utils/prisma";

const blockSchema = z
	.object({
		dayOfWeek: z.nativeEnum(DayOfWeek),
		startMin: z
			.number()
			.int()
			.min(0)
			.max(24 * 60),
		endMin: z
			.number()
			.int()
			.min(0)
			.max(24 * 60),
	})
	.refine((b) => b.endMin > b.startMin, {
		message: "endMin must be greater than startMin",
	});

const bodySchema = z.object({
	blocks: z.array(blockSchema),
});

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const userId = cookies.userId;
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	const { blocks } = await validateBody(event, bodySchema);

	try {
		await prisma.$transaction([
			prisma.evaluatorAvailability.deleteMany({
				where: { evaluatorId: userId },
			}),
			prisma.evaluatorAvailability.createMany({
				data: blocks.map((b) => ({
					evaluatorId: userId,
					dayOfWeek: b.dayOfWeek,
					startMin: b.startMin,
					endMin: b.endMin,
				})),
			}),
		]);
		return { ok: true };
	} catch (e) {
		handlePrismaError(e);
	}
});
