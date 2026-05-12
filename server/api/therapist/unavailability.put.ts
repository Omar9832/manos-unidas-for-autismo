import { z } from "zod";
import { prisma } from "~/server/utils/prisma";

const entrySchema = z
	.object({
		date: z.string().datetime(),
		startMin: z
			.number()
			.int()
			.min(0)
			.max(24 * 60)
			.nullable(),
		endMin: z
			.number()
			.int()
			.min(0)
			.max(24 * 60)
			.nullable(),
	})
	.refine(
		(e) =>
			(e.startMin === null && e.endMin === null) ||
			(e.startMin !== null && e.endMin !== null && e.endMin > e.startMin),
		{
			message:
				"startMin and endMin must both be null (all-day) or both non-null with endMin > startMin",
		}
	);

const bodySchema = z.object({
	entries: z.array(entrySchema),
});

export default defineEventHandler(async (event) => {
	const cookies = parseCookies(event);
	const userId = cookies.userId;
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	const { entries } = await validateBody(event, bodySchema);

	try {
		await prisma.$transaction([
			prisma.therapistUnavailability.deleteMany({
				where: { therapistId: userId },
			}),
			prisma.therapistUnavailability.createMany({
				data: entries.map((e) => ({
					therapistId: userId,
					date: new Date(e.date),
					startMin: e.startMin,
					endMin: e.endMin,
				})),
			}),
		]);
		return { ok: true };
	} catch (e) {
		handlePrismaError(e);
	}
});
