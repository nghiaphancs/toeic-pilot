package com.toeicpilot.identity.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Sends transactional verification emails via Resend REST API (https://api.resend.com/emails).
 * Follows Resend best practices: Idempotency-Key per attempt, retry with backoff on 429/5xx,
 * never retries 4xx, and never blocks sign-up when RESEND_API_KEY is unconfigured.
 */
@Service
public class ResendEmailService {

    private static final Logger log = LoggerFactory.getLogger(ResendEmailService.class);
    private static final URI RESEND_EMAILS_URI = URI.create("https://api.resend.com/emails");
    private static final int MAX_ATTEMPTS = 3;

    private final String apiKey;
    private final String fromAddress;
    private final String frontendUrl;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public ResendEmailService(
        @Value("${app.email.resend-api-key:}") String apiKey,
        @Value("${app.email.from:TOEIC Pilot <onboarding@resend.dev>}") String fromAddress,
        @Value("${app.email.frontend-url:https://toeic-pilot-web-lyart.vercel.app}") String frontendUrl,
        ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.fromAddress = fromAddress;
        this.frontendUrl = frontendUrl != null ? frontendUrl.replaceAll("/+$", "") : "";
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    }

    public boolean isConfigured() {
        return !apiKey.isBlank();
    }

    public boolean sendVerificationEmail(
        String toEmail,
        String fullName,
        String code,
        String idempotencyKey
    ) {
        if (!isConfigured()) {
            log.info("RESEND_API_KEY is not configured; skipping verification email send for {}", toEmail);
            return false;
        }

        String displayName = (fullName != null && !fullName.isBlank()) ? fullName : "bạn";
        String verifyUrl = frontendUrl
            + "/verify-email?email=" + URLEncoder.encode(toEmail, StandardCharsets.UTF_8)
            + "&code=" + URLEncoder.encode(code, StandardCharsets.UTF_8);

        String html = """
            <div style="font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a;">
              <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
                <div style="font-weight: 700; font-size: 16px; color: #1d4ed8; margin-bottom: 14px;">TOEIC Pilot · Precision Study Studio</div>
                <h1 style="font-size: 20px; margin: 0 0 10px; color: #0f172a;">Xác thực địa chỉ email của bạn</h1>
                <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 18px;">
                  Chào %s, cảm ơn bạn đã đăng ký TOEIC Pilot. Vui lòng nhập mã xác thực 6 chữ số dưới đây (hiệu lực 15 phút):
                </p>
                <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #1d4ed8; margin-bottom: 20px;">
                  %s
                </div>
                <div style="text-align: center; margin-bottom: 20px;">
                  <a href="%s" style="display: inline-block; background: #1d4ed8; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 22px; border-radius: 6px;">
                    Xác thực nhanh bằng 1 cú nhấp
                  </a>
                </div>
                <p style="font-size: 12px; color: #64748b; margin: 0;">
                  Nếu bạn không yêu cầu đăng ký tài khoản này, vui lòng bỏ qua email này.
                </p>
              </div>
            </div>
            """.formatted(escapeHtml(displayName), escapeHtml(code), verifyUrl);

        String text = "Chao " + displayName + ",\n\n"
            + "Ma xac thuc email TOEIC Pilot cua ban la: " + code + " (hieu luc 15 phut).\n"
            + "Hoac truy cap lien ket: " + verifyUrl + "\n";

        try {
            String payload = objectMapper.writeValueAsString(Map.of(
                "from", fromAddress,
                "to", List.of(toEmail),
                "subject", "Mã xác thực email TOEIC Pilot: " + code,
                "html", html,
                "text", text
            ));

            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
                HttpRequest request = HttpRequest.newBuilder(RESEND_EMAILS_URI)
                    .timeout(Duration.ofSeconds(15))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .header("Idempotency-Key", idempotencyKey)
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();

                if (status >= 200 && status < 300) {
                    log.info("Sent Resend verification email to {} (status={})", toEmail, status);
                    return true;
                }

                // Do not retry non-429 4xx client errors
                if (status >= 400 && status < 500 && status != 429) {
                    log.warn("Resend rejected verification email for {} (status={}): {}", toEmail, status, response.body());
                    return false;
                }

                // Retry on 429 or 5xx with backoff
                if (attempt < MAX_ATTEMPTS) {
                    long backoffMs = response.headers().firstValue("retry-after")
                        .map(this::parseRetryAfterMs)
                        .orElse(400L * attempt);
                    log.warn("Resend transient error (status={}), retrying attempt {}/{} after {}ms",
                        status, attempt + 1, MAX_ATTEMPTS, backoffMs);
                    Thread.sleep(Math.min(backoffMs, 3000L));
                }
            }
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            log.warn("Interrupted while sending Resend email to {}", toEmail);
        } catch (Exception ex) {
            log.warn("Failed to send Resend verification email to {}: {}", toEmail, ex.getMessage());
        }
        return false;
    }

    private long parseRetryAfterMs(String value) {
        try {
            return Long.parseLong(value.trim()) * 1000L;
        } catch (NumberFormatException ignored) {
            return 1000L;
        }
    }

    private String escapeHtml(String s) {
        return s.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;");
    }
}

