
import { escapeHtml } from "@/utils/escapeHtml";
import { sendEmailWithRetry } from "./emailLogic";

const PORTAL_URL = (
  process.env.APP_URL || "https://ghcmedia.vercel.app"
).replace(/\/+$/, "");

const feedbackPageUrl = (reportId: string) =>
  `${PORTAL_URL}/portal/ratings/${encodeURIComponent(reportId)}`;

type FeedbackMailDetails = {
  recipient: string;
  recipientName: string;
  authorName: string;
  reportTitle: string;
  reportId: string;
  message: string;
};

type FeedbackResponseMailDetails = {
  recipient: string;
  recipientName: string;
  authorName: string;
  reportTitle: string;
  reportId: string;
  feedbackMessage: string;
  response: string;
};

/**
 * Notifies one member/admin about newly submitted report feedback.
 * The API should call this for every user whose role is member or admin.
 */
export const sendFeedbackMail = async ({
  recipient,
  recipientName,
  authorName,
  reportTitle,
  reportId,
  message,
}: FeedbackMailDetails): Promise<void> => {
  const safeRecipientName = escapeHtml(recipientName || "there");
  const safeAuthorName = escapeHtml(authorName);
  const safeReportTitle = escapeHtml(reportTitle);
  const safeMessage = escapeHtml(message);
  const reportUrl = escapeHtml(feedbackPageUrl(reportId));

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>New Report Feedback</title>
      </head>

      <body style="margin:0;padding:0;background-color:#f7f9fc;font-family:Arial,Helvetica,sans-serif;color:#0c2340;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="width:100%;background-color:#f7f9fc;padding:40px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e5eaf0;">

                <tr>
                  <td style="padding:28px 32px;border-bottom:1px solid #edf0f5;">
                    <div style="font-size:20px;font-weight:700;letter-spacing:-0.5px;color:#0c2340;">
                      òduyémi/
                    </div>
                    <div style="margin-top:7px;font-size:10px;color:#718096;letter-spacing:0.08em;text-transform:uppercase;">
                      Global Harvest Church · Media Team
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:40px 32px;">
                    <div style="margin-bottom:12px;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#00a3e0;">
                      Media Portal · Report Feedback
                    </div>

                    <h1 style="margin:0;font-size:26px;line-height:1.25;color:#0c2340;">
                      Hello, ${safeRecipientName}.
                    </h1>

                    <p style="margin:18px 0 0;font-size:14px;line-height:1.8;color:#596579;">
                      New feedback has been submitted on a published report.
                    </p>

                    <div style="margin-top:28px;padding:20px;background-color:#f7f9fc;border:1px solid #e5eaf0;">
                      <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#718096;">
                        Report
                      </div>
                      <div style="margin-top:8px;font-size:16px;font-weight:700;color:#0c2340;">
                        ${safeReportTitle}
                      </div>

                      <div style="margin-top:20px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#718096;">
                        Submitted by
                      </div>
                      <div style="margin-top:7px;font-size:14px;color:#0c2340;">
                        ${safeAuthorName}
                      </div>

                      <div style="margin-top:20px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#718096;">
                        Feedback
                      </div>
                      <div style="margin-top:9px;font-size:14px;line-height:1.8;color:#596579;white-space:pre-wrap;overflow-wrap:anywhere;">
                        ${safeMessage}
                      </div>
                    </div>

                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:30px;">
                      <tr>
                        <td align="center" style="background-color:#0c2340;">
                          <a href="${reportUrl}" target="_blank" rel="noopener noreferrer"
                            style="display:inline-block;padding:15px 25px;font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;">
                            View report feedback &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p style="margin:30px 0 0;font-size:12px;line-height:1.8;color:#718096;">
                      Thank you for being part of the Global Harvest Church Media Team.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:22px 32px;border-top:1px solid #edf0f5;background-color:#f7f9fc;">
                    <p style="margin:0;font-size:10px;line-height:1.7;color:#718096;text-align:center;">
                      Secure · Private · Professional
                    </p>
                    <p style="margin:7px 0 0;font-size:10px;color:#9aa4b2;text-align:center;">
                      &copy; ${new Date().getFullYear()} Òduyémi · Artisanery Tech Studio
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  await sendEmailWithRetry(
    recipient,
    `New feedback on: ${reportTitle}`,
    htmlContent
  );
};

/**
 * Notifies only the original feedback author when an admin responds.
 */
export const sendFeedbackResponse = async ({
  recipient,
  recipientName,
  authorName,
  reportTitle,
  reportId,
  feedbackMessage,
  response,
}: FeedbackResponseMailDetails): Promise<void> => {
  const safeRecipientName = escapeHtml(recipientName || "there");
  const safeAuthorName = escapeHtml(authorName);
  const safeReportTitle = escapeHtml(reportTitle);
  const safeFeedback = escapeHtml(feedbackMessage);
  const safeResponse = escapeHtml(response);
  const reportUrl = escapeHtml(feedbackPageUrl(reportId));

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>A Response to Your Report Feedback</title>
      </head>

      <body style="margin:0;padding:0;background-color:#f7f9fc;font-family:Arial,Helvetica,sans-serif;color:#0c2340;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
          style="width:100%;background-color:#f7f9fc;padding:40px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e5eaf0;">

                <tr>
                  <td style="padding:28px 32px;border-bottom:1px solid #edf0f5;">
                    <div style="font-size:20px;font-weight:700;letter-spacing:-0.5px;color:#0c2340;">
                      òduyémi/
                    </div>
                    <div style="margin-top:7px;font-size:10px;color:#718096;letter-spacing:0.08em;text-transform:uppercase;">
                      Global Harvest Church · Media Team
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="padding:40px 32px;">
                    <div style="margin-bottom:12px;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#00a3e0;">
                      Feedback Update
                    </div>

                    <h1 style="margin:0;font-size:26px;line-height:1.25;color:#0c2340;">
                      Hello, ${safeRecipientName}.
                    </h1>

                    <p style="margin:18px 0 0;font-size:14px;line-height:1.8;color:#596579;">
                      Thank you for sharing your feedback. An administrator has responded to your submission.
                    </p>

                    <div style="margin-top:28px;padding:20px;background-color:#f7f9fc;border:1px solid #e5eaf0;">
                      <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#718096;">
                        Report
                      </div>
                      <div style="margin-top:8px;font-size:16px;font-weight:700;color:#0c2340;">
                        ${safeReportTitle}
                      </div>

                      <div style="margin-top:20px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#718096;">
                        Your feedback
                      </div>
                      <div style="margin-top:9px;font-size:14px;line-height:1.8;color:#596579;white-space:pre-wrap;overflow-wrap:anywhere;">
                        ${safeFeedback}
                      </div>
                    </div>

                    <div style="margin-top:20px;padding:22px;background-color:#eef7fb;border-left:3px solid #00a3e0;">
                      <div style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#007fae;">
                        Administrator's response
                      </div>
                      <div style="margin-top:12px;font-size:14px;line-height:1.8;color:#0c2340;white-space:pre-wrap;overflow-wrap:anywhere;">
                        ${safeResponse}
                      </div>
                    </div>

                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:30px;">
                      <tr>
                        <td align="center" style="background-color:#0c2340;">
                          <a href="${reportUrl}" target="_blank" rel="noopener noreferrer"
                            style="display:inline-block;padding:15px 25px;font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;">
                            View feedback in portal &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p style="margin:30px 0 0;font-size:12px;line-height:1.8;color:#718096;">
                      Thank you for contributing to continuous improvement within the Media Team.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding:22px 32px;border-top:1px solid #edf0f5;background-color:#f7f9fc;">
                    <p style="margin:0;font-size:10px;line-height:1.7;color:#718096;text-align:center;">
                      Secure · Private · Professional
                    </p>
                    <p style="margin:7px 0 0;font-size:10px;color:#9aa4b2;text-align:center;">
                      &copy; ${new Date().getFullYear()} Òduyémi · Artisanery Tech Studio
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  await sendEmailWithRetry(
    recipient,
    `A response to your feedback: ${reportTitle}`,
    htmlContent
  );
};
