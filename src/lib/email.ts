import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.EMAIL_FROM ?? "Velorex Fashion <orders@velorex.fashion>";

export async function sendOrderConfirmation(params: {
  to: string;
  orderNumber: string;
  total: string;
}) {
  return resend.emails.send({
    from: FROM,
    to: params.to,
    subject: `Order confirmed — ${params.orderNumber}`,
    html: orderTemplate(params),
  });
}

export async function sendEmail(to: string, subject: string, html: string) {
  return resend.emails.send({ from: FROM, to, subject, html });
}

function orderTemplate({
  orderNumber,
  total,
}: {
  orderNumber: string;
  total: string;
}) {
  return `
  <div style="background:#0A0A0A;color:#fff;font-family:Inter,Arial,sans-serif;padding:40px">
    <h1 style="letter-spacing:2px">VELOREX FASHION</h1>
    <p style="color:#D4AF37;text-transform:uppercase;letter-spacing:3px;font-size:12px">Wear The Culture</p>
    <hr style="border-color:#222" />
    <h2>Thank you for your order</h2>
    <p>Your order <strong>${orderNumber}</strong> has been confirmed.</p>
    <p>Order total: <strong>${total}</strong></p>
    <p style="color:#888;font-size:13px">We'll email you again when it ships.</p>
  </div>`;
}
