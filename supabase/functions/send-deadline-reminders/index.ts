import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Get allowed origins from environment or default to the Supabase project URL
const getAllowedOrigin = (req: Request): string => {
  const origin = req.headers.get("origin") || "";
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  
  // Extract the project domain from Supabase URL for development
  const projectDomain = supabaseUrl.replace("https://", "").replace(".supabase.co", "");
  
  // Allow lovable.app domains and localhost for development
  const allowedPatterns = [
    /^https:\/\/.*\.lovable\.app$/,
    /^https:\/\/.*\.lovable\.dev$/,
    /^http:\/\/localhost:\d+$/,
  ];
  
  if (allowedPatterns.some(pattern => pattern.test(origin))) {
    return origin;
  }
  
  // Default to first allowed pattern or empty (deny)
  return "";
};

const getCorsHeaders = (req: Request) => ({
  "Access-Control-Allow-Origin": getAllowedOrigin(req),
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
});

interface Application {
  id: string;
  opportunity_name: string;
  organization: string;
  opportunity_type: string;
  deadline: string | null;
  status: string;
  application_url: string | null;
}

interface ReminderRequest {
  recipient_email: string;
  days_threshold?: number;
}

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Validate email format
const isValidEmail = (email: string): boolean => {
  return typeof email === 'string' && 
         email.length <= 254 && 
         EMAIL_REGEX.test(email);
};

// Validate days threshold
const isValidDaysThreshold = (days: unknown): days is number => {
  return typeof days === 'number' && 
         Number.isInteger(days) && 
         days >= 1 && 
         days <= 365;
};

const handler = async (req: Request): Promise<Response> => {
  const corsHeaders = getCorsHeaders(req);
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header for user verification
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      console.error("No authorization header provided");
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create Supabase client with user's auth token
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    
    // Create client with user token to verify identity
    const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    });
    
    // Get the authenticated user
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !user) {
      console.error("Failed to get user:", userError);
      return new Response(
        JSON.stringify({ error: "Invalid authentication" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Create service role client to check admin status
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Verify user is admin
    const { data: roleData, error: roleError } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    
    if (roleError || !roleData) {
      console.error("User is not admin or role check failed:", roleError);
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    const { recipient_email, days_threshold = 7 }: ReminderRequest = body;
    
    console.log(`Processing deadline reminders request from admin ${user.id}`);

    // Validate email format
    if (!recipient_email || !isValidEmail(recipient_email)) {
      return new Response(
        JSON.stringify({ error: "Valid email address is required" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Validate days threshold
    const validatedThreshold = isValidDaysThreshold(days_threshold) ? days_threshold : 7;

    console.log(`Sending reminders to ${recipient_email} with threshold of ${validatedThreshold} days`);

    // Fetch applications with upcoming deadlines using service role
    const { data: applications, error: fetchError } = await supabaseAdmin
      .from("applications")
      .select("*")
      .not("deadline", "is", null)
      .not("status", "in", '("Accepted","Rejected")');

    if (fetchError) {
      console.error("Error fetching applications:", fetchError);
      return new Response(
        JSON.stringify({ error: "Failed to fetch application data" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Found ${applications?.length || 0} applications with deadlines`);

    // Filter applications with upcoming deadlines
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingDeadlines = (applications || []).filter((app: Application) => {
      if (!app.deadline) return false;
      const deadlineDate = new Date(app.deadline);
      const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= validatedThreshold;
    }).sort((a: Application, b: Application) => {
      return new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime();
    });

    if (upcomingDeadlines.length === 0) {
      console.log("No upcoming deadlines found within threshold");
      return new Response(
        JSON.stringify({ message: "No upcoming deadlines to remind about", sent: false }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Found ${upcomingDeadlines.length} applications with upcoming deadlines`);

    // Build email content
    const getDeadlineStatus = (deadline: string) => {
      const deadlineDate = new Date(deadline);
      const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) return { label: `${Math.abs(diffDays)} days overdue`, color: "#ef4444" };
      if (diffDays === 0) return { label: "Due today!", color: "#ef4444" };
      if (diffDays <= 3) return { label: `${diffDays} days left`, color: "#f97316" };
      return { label: `${diffDays} days left`, color: "#eab308" };
    };

    // Escape HTML to prevent XSS in email content
    const escapeHtml = (text: string): string => {
      return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    };

    const applicationRows = upcomingDeadlines.map((app: Application) => {
      const status = getDeadlineStatus(app.deadline!);
      return `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <strong>${escapeHtml(app.opportunity_name)}</strong><br>
            <span style="color: #6b7280; font-size: 14px;">${escapeHtml(app.organization)}</span>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(app.opportunity_type)}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(app.deadline || '')}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <span style="background-color: ${status.color}20; color: ${status.color}; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;">
              ${escapeHtml(status.label)}
            </span>
          </td>
        </tr>
      `;
    }).join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Application Deadline Reminders</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(135deg, #f97316, #ef4444); padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">⏰ Application Deadline Reminders</h1>
          </div>
          <div style="padding: 24px;">
            <p style="color: #374151; font-size: 16px; margin-bottom: 20px;">
              You have <strong>${upcomingDeadlines.length}</strong> application${upcomingDeadlines.length !== 1 ? 's' : ''} with upcoming deadlines:
            </p>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <thead>
                <tr style="background-color: #f3f4f6;">
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Opportunity</th>
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Type</th>
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Deadline</th>
                  <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${applicationRows}
              </tbody>
            </table>
            <p style="color: #6b7280; font-size: 14px; margin-top: 24px; text-align: center;">
              Don't forget to submit your applications before the deadlines!
            </p>
          </div>
          <div style="background-color: #f3f4f6; padding: 16px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              This is an automated reminder from your portfolio application tracker.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email
    const emailResponse = await resend.emails.send({
      from: "Application Tracker <onboarding@resend.dev>",
      to: [recipient_email],
      subject: `⏰ ${upcomingDeadlines.length} Application Deadline${upcomingDeadlines.length !== 1 ? 's' : ''} Coming Up!`,
      html: emailHtml,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ 
        message: `Reminder sent for ${upcomingDeadlines.length} applications`,
        sent: true,
        applications_count: upcomingDeadlines.length
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    // Log detailed error server-side only
    console.error("Error in send-deadline-reminders function:", error);
    
    // Return generic error message to client
    return new Response(
      JSON.stringify({ error: "An error occurred processing your request" }),
      { status: 500, headers: { "Content-Type": "application/json", ...getCorsHeaders(req) } }
    );
  }
};

serve(handler);
