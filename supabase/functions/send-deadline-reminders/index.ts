import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { recipient_email, days_threshold = 7 }: ReminderRequest = await req.json();
    
    console.log(`Processing deadline reminders for ${recipient_email} with threshold of ${days_threshold} days`);

    if (!recipient_email) {
      throw new Error("Recipient email is required");
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch applications with upcoming deadlines
    const { data: applications, error: fetchError } = await supabase
      .from("applications")
      .select("*")
      .not("deadline", "is", null)
      .not("status", "in", '("Accepted","Rejected")');

    if (fetchError) {
      console.error("Error fetching applications:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${applications?.length || 0} applications with deadlines`);

    // Filter applications with upcoming deadlines
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingDeadlines = (applications || []).filter((app: Application) => {
      if (!app.deadline) return false;
      const deadlineDate = new Date(app.deadline);
      const diffDays = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= days_threshold;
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

    const applicationRows = upcomingDeadlines.map((app: Application) => {
      const status = getDeadlineStatus(app.deadline!);
      return `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <strong>${app.opportunity_name}</strong><br>
            <span style="color: #6b7280; font-size: 14px;">${app.organization}</span>
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${app.opportunity_type}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${app.deadline}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
            <span style="background-color: ${status.color}20; color: ${status.color}; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 500;">
              ${status.label}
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
        applications_count: upcomingDeadlines.length,
        email_response: emailResponse 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-deadline-reminders function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
