// lib/api/steps.ts
import type { PipeStep } from "./pipe";
import { createClient } from "@/lib/supabase/server";
import { AuthError } from "@supabase/supabase-js";

interface TodoRequestBody {
	text: string;
}

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type AthleteBody = {
    first_name: string;
    last_name: string;
    email: string;
    phone_number?: string;
    date_of_birth: string;
    gender: 'male' | 'female' | 'other';
    club?: string;
    license_number?: string;
    emergency_contact_full_name: string;
    emergency_contact_phone_number: string;
    emergency_contact_relationship: string;
    idempotence_key: string;
    extra_data?: Json;
};



// Valida que haya body
export const requireBody: PipeStep = async (ctx) => {
	const body = await ctx.req.json().catch(() => null);
	if (!body) throw new Error("Missing body");
	return { ...ctx, body };
};

// Autenticación básica
export const requireAuth: PipeStep = async (ctx) => {
	const supabaseServerClient = createClient();
	const { data: user, error } = await (
		await supabaseServerClient
	).auth.getUser();

	if (error) {
		if (
			error instanceof AuthError &&
			error.message === "Auth session missing!"
		) {
			throw new Error("Unauthorized", {
				cause: {
					status: 401,
				},
			});
		}
		console.error(error);
		throw new Error(error.message);
	}
	if (!user) {
		throw new Error("Unauthorized", { cause: { status: 401 } });
	}
	return { ...ctx, user };
};

const todos: Array<{ id: number; text: string }> = [
	{ id: 1, text: "Aprender React Query" },
];
// Lógica de negocio
export const createTodo: PipeStep = async (ctx) => {
	const body = ctx.body as TodoRequestBody;
	const { text } = body;
	if (!text) throw new Error("Text is required");

	// Aquí podrías llamar a DB
	const newTodo = { id: Date.now(), text };
	todos.push(newTodo);
	return { ...ctx, result: newTodo };
};

export const getTodos: PipeStep = async (ctx) => {
	return { ...ctx, data: todos };
};


export const getAthletes:PipeStep = async (ctx) =>{
	const supabaseServerClient = await createClient();


	const {data} = await supabaseServerClient.from("athletes").select()
	return {...ctx, data}
}

export const getAthleteByUserId:PipeStep = async (ctx) => {
	const supabaseServerClient = await createClient();
	const { data: user, error } = await supabaseServerClient.auth.getUser();
	if(error) throw error;

	const {data} = await supabaseServerClient.from("athletes").select().eq("user_id", user.user.id)
	return {...ctx, data}
}

export const createAthlete:PipeStep = async (ctx) => {
	const supabaseServerClient = await createClient();
	const { data: user, error } = await supabaseServerClient.auth.getUser();
	if(error) throw error;
	const body = ctx.body as AthleteBody;
	const { first_name, last_name, email, phone_number, date_of_birth, gender, club, license_number, emergency_contact_full_name, emergency_contact_phone_number, emergency_contact_relationship, idempotence_key, extra_data } = body;
	if (!first_name) throw new Error("First name is required");
	if (!last_name) throw new Error("Last name is required");
	if (!email) throw new Error("Email is required");
	if (!date_of_birth) throw new Error("Date of birth is required");
	if (!gender) throw new Error("Gender is required");
	if (!emergency_contact_full_name) throw new Error("Emergency contact full name is required");
	if (!emergency_contact_phone_number) throw new Error("Emergency contact phone number is required");
	if (!emergency_contact_relationship) throw new Error("Emergency contact relationship is required");
	if (!idempotence_key) throw new Error("Idempotence key is required");
	const athleteData = {
		id: crypto.randomUUID(),
		first_name,
		last_name,
		email,
		phone_number,
		date_of_birth,
		gender,
		club,
		license_number,
		emergency_contact_full_name,
		emergency_contact_phone_number,
		emergency_contact_relationship,
		extra_data: extra_data || null,
		idempotence_key,
		user_id: user.user.id
	};

	const { data, error:errorAthletes } = await supabaseServerClient
		.from("athletes")
		.insert(athleteData)
		.select();
	if (errorAthletes) throw errorAthletes;
	return { ...ctx, data };
}