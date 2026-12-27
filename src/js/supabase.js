import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://rfadxhykrdgutwbywtds.supabase.co";
const SUPABASE_KEY = "sb_publishable_7ukUkihR05cTnWtl0MoMTA_hcytE0pt";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
