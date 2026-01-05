import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function formatSupabaseError(error: unknown) {
  if (!error) return "Unknown error";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && "message" in error && typeof (error as any).message === "string") {
    return (error as any).message;
  }
  return JSON.stringify(error);
}

export async function ensureAccountExists(userId: string) {
  try {
    if (!userId) {
      const message = "Missing user id while ensuring account";
      toast.error(message);
      throw new Error(message);
    }

    // Check if account exists
    const { data: existingAccount, error: fetchError } = await supabase
      .from("accounts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      const message = formatSupabaseError(fetchError);
      console.error("Error fetching account:", fetchError);
      toast.error(`Error fetching account: ${message}`);
      throw new Error(message);
    }

    if (existingAccount) {
      return existingAccount;
    }

    // Create account if it doesn't exist
    console.log("Creating new account for user:", userId);
    const { data: newAccount, error } = await supabase
      .from("accounts")
      .insert({
        user_id: userId,
        account_number: `GB${Math.floor(10000000 + Math.random() * 90000000)}`,
        account_type: "savings",
        balance: 0,
      })
      .select()
      .single();

    if (error) {
      const message = formatSupabaseError(error);
      console.error("Error creating account:", error);
      toast.error(`Error creating account: ${message}`);
      throw new Error(message);
    }

    if (!newAccount) {
      const message = "Account creation returned no data";
      toast.error(message);
      throw new Error(message);
    }

    console.log("Account created successfully:", newAccount);
    toast.success("Account created successfully!");
    return newAccount;
  } catch (error: any) {
    const message = formatSupabaseError(error);
    console.error("Error ensuring account exists:", error);
    toast.error(message || "Failed to create/fetch account");
    throw new Error(message);
  }
}
