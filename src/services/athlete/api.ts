import { api } from "../api.conf";
import type { Database } from "@/lib/supabase/types/server";
// GET: obtener todos los todos
export async function getAthletes() {
    const { data }: {
        data: Database['public']['Tables']['athletes']['Row'][]
    } = await api.get("/athletes");
    return data;
}   

export async function getAthletesByUserId(){
    const { data }: {
        data: Database['public']['Tables']['athletes']['Row'][]
    } = await api.get("/athletes/by-user");
    return data;
}

// POST: crear un nuevo todo
export async function addAthlete(todo: Database['public']['Tables']['athletes']['Insert']) {
    const { data }:{
        data: Database['public']['Tables']['athletes']['Row']
    } = await api.post("/athletes", todo);
    return data;
}
