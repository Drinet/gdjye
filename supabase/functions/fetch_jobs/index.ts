import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CVBankasJob {
  id: string;
  title: string;
  company: string;
  location: string;
  postedDate: string;
  jobUrl: string;
  salary?: {
    min?: number;
    max?: number;
  };
  description: string;
  deadline?: string;
}

async function fetchCVBankasJobs(): Promise<CVBankasJob[]> {
  try {
    const response = await fetch(
      "https://www.cv.lt/api/jobs?limit=50&country=LT",
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Career OS Bot)",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`CV Bankas API error: ${response.status}`);
    }

    const data = await response.json();
    return (data.jobs || []).map((job: any) => ({
      id: job.id || `cv_${Math.random()}`,
      title: job.title || "Unknown",
      company: job.company || "Unknown",
      location: job.location || "Remote",
      postedDate: job.posted_date || new Date().toISOString().split('T')[0],
      jobUrl: job.url || "",
      salary: job.salary ? {
        min: job.salary.min,
        max: job.salary.max,
      } : undefined,
      description: job.description || "",
      deadline: job.deadline,
    }));
  } catch (error) {
    console.error("Error fetching CV Bankas jobs:", error);
    return [];
  }
}

async function fetchJoobleJobs(): Promise<CVBankasJob[]> {
  try {
    const response = await fetch(
      "https://jooble.org/api/v2/metaSearch?keywords=&location=Lithuania&limit=50",
      {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Career OS Bot)",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Jooble API error: ${response.status}`);
    }

    const data = await response.json();
    return (data.jobs || []).map((job: any) => ({
      id: job.id || `jooble_${Math.random()}`,
      title: job.title || "Unknown",
      company: job.company || "Unknown",
      location: job.location || "Remote",
      postedDate: new Date().toISOString().split('T')[0],
      jobUrl: job.link || "",
      description: job.snippet || "",
    }));
  } catch (error) {
    console.error("Error fetching Jooble jobs:", error);
    return [];
  }
}

async function storeJobs(jobs: CVBankasJob[], source: string) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseServiceRole) {
    throw new Error("Missing Supabase environment variables");
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRole);

  const jobRecords = jobs.map((job) => ({
    source,
    source_job_id: job.id,
    title: job.title,
    company_name: job.company,
    location: job.location,
    salary_min: job.salary?.min || null,
    salary_max: job.salary?.max || null,
    description: job.description,
    job_url: job.jobUrl,
    posted_date: job.postedDate,
    deadline: job.deadline || null,
    tags: ["tech", "job"],
  }));

  for (const record of jobRecords) {
    await supabase
      .from("job_listings")
      .upsert(record, {
        onConflict: "source,source_job_id",
      });
  }

  return jobRecords.length;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const cvBankasJobs = await fetchCVBankasJobs();
    const joobleJobs = await fetchJoobleJobs();

    const cvBankasCount = await storeJobs(cvBankasJobs, "cv_bankas");
    const joobleCount = await storeJobs(joobleJobs, "jooble");

    const response = {
      success: true,
      summary: {
        cv_bankas: cvBankasCount,
        jooble: joobleCount,
        total: cvBankasCount + joobleCount,
      },
    };

    return new Response(JSON.stringify(response), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
      status: 200,
    });
  } catch (error) {
    console.error("Function error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
        status: 500,
      }
    );
  }
});
