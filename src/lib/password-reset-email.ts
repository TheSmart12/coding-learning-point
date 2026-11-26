import { Resend } from 'resend';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[character] ?? character;
  });
}

function getAppUrl(): URL {
  const configuredUrl = process.env.APP_URL;

  if (!configuredUrl) {
    throw new Error('APP_URL is not configured.');
  }

  const url = new URL(configuredUrl);

  if (url.username || url.password || url.search || url.hash) {
    throw new Error('APP_URL contains unsupported URL components.');
  }

  if (process.env.NODE_ENV === 'production') {
    if (url.protocol !== 'https:') {
      throw new Error('APP_URL must use HTTPS in production.');
    }
  } else if (
    url.protocol !== 'https:' &&
    !(url.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
  ) {
    throw new Error('APP_URL must use HTTPS or a local development URL.');
  }

  return url;
}

export async function sendPasswordResetEmail(input: {
  to: string;
  name: string;
  token: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from || /[\r\n]/.test(from)) {
    throw new Error('Transactional email configuration is incomplete.');
  }

  if (
    !input.to ||
    !input.name ||
    !input.token ||
    !/^[A-Za-z0-9_-]{40,100}$/.test(input.token)
  ) {
    throw new Error('Invalid password reset email input.');
  }

  const baseUrl = getAppUrl();
  const basePath = baseUrl.pathname.replace(/\/+$/, '');
  const resetUrl = new URL(
    `${basePath}/auth/reset-password`,
    baseUrl.origin
  );

  // URL fragments are not sent to the web server in HTTP requests.
  resetUrl.hash = new URLSearchParams({ token: input.token }).toString();

  const safeName = escapeHtml(input.name);
  const plainName = input.name.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
  const link = resetUrl.toString();
  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from,
    to: input.to,
    subject: 'Reset your CodingLearningPoint password',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#172033;line-height:1.6">
        <h2>Password reset request</h2>
        <p>Hello ${safeName},</p>
        <p>We received a request to reset your CodingLearningPoint password.</p>
        <p>
          <a href="${escapeHtml(link)}"
             style="display:inline-block;background:#2563eb;color:#fff;padding:12px 20px;text-decoration:none;border-radius:8px">
            Reset password
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
        <p>CodingLearningPoint Security</p>
      </div>
    `,
    text: [
      `Hello ${plainName},`,
      '',
      'We received a request to reset your CodingLearningPoint password.',
      '',
      `Reset your password: ${link}`,
      '',
      'This link expires in 30 minutes and can only be used once.',
      'If you did not request this, ignore this email.',
      '',
      'CodingLearningPoint Security'
    ].join('\n')
  });

  if (error || !data?.id) {
    throw new Error('Password reset email delivery failed.');
  }
}

