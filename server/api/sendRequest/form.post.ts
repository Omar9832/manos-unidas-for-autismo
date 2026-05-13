import { getCookie, defineEventHandler, readBody, createError } from "h3";
import { prisma } from "../../utils/prisma";

export default defineEventHandler(async (event) => {
	console.log('heheheh')
	const body = await readBody(event);
	const isLoggedIn = !body.firstName;
	console.log("wooooo");
	if (!isLoggedIn) {
		const request = await prisma.appointmentRequest.create({
			data: {
				firstName: body.firstName,
				middleName: body.middleName || null,
				lastName: body.lastName,
				email: body.email,
				phone: body.phone,
				whatsApp: body.whatsApp,
				domRepId: body.domRepId,
				services: JSON.stringify(body.services || []),
			},
		});
		console.log("just created prisma gooblydegook");
		console.log(request);
		return { success: true, request };
	} else {
		const userId = getCookie(event, "userId");

		if (!userId) {
			throw createError({
				statusCode: 401,
				statusMessage: "Not authenticated",
			});
		}

		const request = await prisma.loggedInRequest.create({
			data: {
				services: JSON.stringify(body.services ?? []),
				userId: userId,
			},
		});
		return { success: true, request };
	}
});
