import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const unassigned = getQuery(event).unassigned === "true";

	const where: Record<string, unknown> = {};
	if (unassigned) {
		where.therapistId = null;
	}

	return await prisma.therapistReferral.findMany({
		where,
		select: {
			id: true,
			patientId: true,
			therapistId: true,
			evaluatorId: true,
			submittedAt: true,
			therapyRecommendation: true,
			therapistType: true,
			Patient: {
				select: {
					id: true,
					identification: true,
					diagnosed: true,
					User: {
						select: {
							dob: true,
							gender: true,
							User: {
								select: {
									id: true,
									fName: true,
									lName: true,
								},
							},
						},
					},
				},
			},
			Evaluator: {
				select: {
					id: true,
					fName: true,
					lName: true,
				},
			},
		},
		orderBy: { submittedAt: "asc" },
	});
});
