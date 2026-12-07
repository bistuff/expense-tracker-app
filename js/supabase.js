import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://supabase.com/dashboard/project/mhpsdzlrolqkpmvfofga/settings/api-keys';
const SUPABASE_ANON_KEY = 'sb_publishable_E0Mq2ejvR6WcK3MZIbZmIg_fEu5vuHx';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user;
}

export async function signInWithEmail(email, password) {
    return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithEmail(email, password) {
    return supabase.auth.signUp({ email, password });
}

export async function signOut() {
    return supabase.auth.signOut();
}

export async function fetchTransactions() {
    const { data, error } = await supabase
        .from('transactions')
        .select('id, text, amount, category, date')
        .order('date', { ascending: false })
        .order('id', { ascending: false });

    if (error) throw error;
    return (data || []).map((row) => ({
        id: row.id,
        text: row.text,
        amount: Number(row.amount),
        category: row.category,
        date: row.date
    }));
}

export async function insertTransaction(tx, userId) {
    const { data, error } = await supabase
        .from('transactions')
        .insert({
            user_id: userId,
            text: tx.text,
            amount: tx.amount,
            category: tx.category,
            date: tx.date
        })
        .select('id, text, amount, category, date')
        .single();

    if (error) throw error;
    return {
        id: data.id,
        text: data.text,
        amount: Number(data.amount),
        category: data.category,
        date: data.date
    };
}

export async function deleteTransactionById(id) {
    const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

    if (error) throw error;
}
