import { prisma } from "~/server/utils/prisma";
import { UserType } from "@prisma/client";

export default defineEventHandler(async () => {
	return await prisma.user.findMany({
		where: { type: UserType.EVALUATOR },
		select: { id: true, fName: true, mInit: true, lName: true },
		orderBy: [{ fName: "asc" }, { lName: "asc" }],
	});
});
