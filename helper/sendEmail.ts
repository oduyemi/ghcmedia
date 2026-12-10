import { transporter } from "./tansporter";

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
) => {
  await transporter.sendMail({
    from: `"Media Team | Global Harvest Church Maryland, Lagos" <info@oduyemi.dev>`,
    to,
    subject,
    html,
  });
};