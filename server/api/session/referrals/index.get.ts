import { prisma } from "~/server/utils/prisma";
import { AccessPermission } from "~/types/permissions";

export default defineEventHandler(async (event) => {
	const userId = getCookie(event, "userId");
	const access = event.context.permissions ?? {};

	const isEvaluator = access[AccessPermission.EVALUATOR] === true;
	const isAdmin = access[AccessPermission.ADMIN] === true;
	const isUserService = access[AccessPermission.USER_SERVICE] === true;

	const where: Record<string, unknown> = {
		scheduledDate: { not: null },
		status: "PENDING",
	};
	if (isEvaluator && !isAdmin && !isUserService && userId) {
		where.evaluatorId = userId;
	}

	const requests = await prisma.appointmentRequest.findMany({
		where,
		orderBy: { scheduledDate: "asc" },
		include: {
			Patient: {
				include: {
					User: {
						include: {
							User: true,
						},
					},
					TherapistReferrals: {
						orderBy: { submittedAt: "desc" },
						take: 1,
						select: {
							therapistType: true,
							therapyRecommendation: true,
						},
					},
				},
			},
		},
	});

	return requests.map((r) => {
		const linkedPatient = r.Patient;
		const nonEmployee = linkedPatient?.User ?? null;
		const userRow = nonEmployee?.User ?? null;

		const firstName = userRow?.fName ?? r.firstName;
		const lastName = userRow?.lName ?? r.lastName;
		const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();

		let age: number | null = null;
		if (nonEmployee?.dob) {
			const dob = new Date(nonEmployee.dob);
			const now = new Date();
			age = now.getFullYear() - dob.getFullYear();
			const m = now.getMonth() - dob.getMonth();
			if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age -= 1;
		}

		const latestReferral = linkedPatient?.TherapistReferrals?.[0] ?? null;

		return {
			id: r.id,
			scheduledDate: r.scheduledDate,
			services: r.services,
			createdAt: r.createdAt,
			therapistType: latestReferral?.therapistType ?? null,
			therapyRecommendation:
				latestReferral?.therapyRecommendation ?? null,
			therapist: null,
			patient: {
				id: linkedPatient?.id ?? null,
				firstName,
				lastName,
				name: fullName,
				age,
				gender: nonEmployee?.gender ?? null,
				identification: linkedPatient?.identification ?? r.domRepId,
				email: userRow?.email ?? r.email,
				phone: userRow?.phone ?? r.phone,
				whatsApp: userRow?.whatsApp ?? r.whatsApp,
				contactPref: userRow?.contactPref ?? null,
				diagnosed: linkedPatient?.diagnosed ?? null,
				sponsorId: linkedPatient?.sponsorId ?? null,
			},
		};
	});
});
