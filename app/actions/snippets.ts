"use server";

import {
	createSnippet,
	deleteSnippet,
	resolveTagIds,
	snippetSlugExists,
	updateSnippet,
} from "@/db/snippet";
import { getCurrentUserFromToken } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/error";
import { uniqueSlug } from "@/lib/slug";
import { snippetSchema } from "@/lib/validators";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

export async function createSnippetAction(formData: FormData) {
	const user = await getCurrentUserFromToken();
	if (!user) throw new UnauthorizedError("Unauthorized");
	const raw = {
		title: formData.get("title"),
		description: formData.get("description"),
		code: formData.get("code"),
		language: formData.get("language"),
		visibility: formData.get("visibility"),
		tags: formData.getAll("tags"),
	};
	const body = snippetSchema.parse(raw);
	const slug = await uniqueSlug(body.title, (s) =>
		snippetSlugExists(user.userId, s),
	);
	const { tags, ...snippetData } = body;
	const tagIds = tags ? await resolveTagIds(tags) : [];

	await createSnippet({
		...snippetData,
		slug,
		userId: user.userId,
		tagIds,
	});
	// Bust the dashboard cache + the user's public profile
	revalidateTag(`user-snippets-${user.userId}`, "max");
	revalidatePath("/dashboard");

	redirect("/dashboard");
}

export async function updateSnippetAction(id: string, formData: FormData) {
	const user = await getCurrentUserFromToken();
	if (!user) throw new UnauthorizedError("Unauthorized");
	const raw = {
		title: formData.get("title"),
		description: formData.get("description"),
		code: formData.get("code"),
		language: formData.get("language"),
		visibility: formData.get("visibility"),
		tags: formData.getAll("tags"),
	};
	const body = snippetSchema.partial().parse(raw);
	const { tags, ...snippetData } = body;
	const tagIds = tags ? await resolveTagIds(tags) : undefined;
	await updateSnippet(id, user.userId, snippetData, tagIds);

	revalidateTag(`user-snippets-${user.userId}`, "max");
	revalidatePath("/dashboard");

	redirect("/dashboard");
}

export async function deleteSnippetAction(id: string) {
	const user = await getCurrentUserFromToken();
	if (!user) throw new UnauthorizedError("Unauthorized");
	await deleteSnippet(id, user.userId);

	revalidateTag(`user-snippets-${user.userId}`, "max");
	revalidatePath("/dashboard");
}
