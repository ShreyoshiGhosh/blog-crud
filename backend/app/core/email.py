import httpx

from app.core.config import settings


async def send_verification_email(to_email: str, verify_url: str):
    if not settings.RESEND_API_KEY:
        raise RuntimeError("RESEND_API_KEY is not configured")

    payload = {
        "from": "Your App <no-reply@yourdomain.com>",
        "to": [to_email],
        "subject": "Verify your email",
        "html": f"""
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2>Verify your email</h2>
              <p>Click the link below to verify your account:</p>
              <p><a href="{verify_url}">{verify_url}</a></p>
              <p>This link will expire soon.</p>
            </div>
        """,
    }

    headers = {
        "Authorization": f"Bearer {settings.RESEND_API_KEY}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.resend.com/emails",
            json=payload,
            headers=headers,
        )
        response.raise_for_status()
        return response.json()