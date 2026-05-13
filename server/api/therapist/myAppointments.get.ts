import { prisma } from "~/server/utils/prisma";

export default defineEventHandler(async (event) => {
	const userId = getCookie(event, "userId");
	if (!userId) {
		throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
	}

	const sessions = await prisma.session.findMany({
		where: { therapistId: userId, status: "PENDING" },
		orderBy: { time: "asc" },
		select: {
			id: true,
			time: true,
			duration: true,
			Type: { select: { name: true } },
			Patients: {
				select: {
					Patient: {
						select: {
							id: true,
							User: {
								select: {
									User: {
										select: { fName: true, lName: true },
									},
								},
							},
						},
					},
				},
			},
		},
	});

	return sessions.map((s) => {
		const first = s.Patients[0]?.Patient;
		const u = first?.User?.User;
		return {
			id: s.id,
			time: s.time,
			duration: s.duration,
			typeName: s.Type?.name ?? null,
			patientId: first?.id ?? null,
			patientName: u ? `${u.fName} ${u.lName}`.trim() : null,
		};
	});
});
