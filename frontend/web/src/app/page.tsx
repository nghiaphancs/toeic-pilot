export default function HomePage() {
  const gatewayUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

  return (
    <main
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        backgroundColor: "#F8FAFC",
        color: "#0F172A",
        minHeight: "100vh",
        padding: "3rem 1.5rem",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #E2E8F0",
            borderRadius: 10,
            padding: "2rem",
          }}
        >
          <span
            style={{
              display: "inline-block",
              backgroundColor: "#EFF6FF",
              color: "#1D4ED8",
              fontSize: 13,
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: 999,
              marginBottom: 12,
            }}
          >
            Phase 1 Infrastructure Ready
          </span>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: "0 0 8px" }}>
            TOEIC AI Platform (`toeic-pilot` v0.3)
          </h1>
          <p style={{ color: "#475569", margin: "0 0 24px", lineHeight: 1.6 }}>
            Practical Microservices: Spring Cloud Gateway + Spring Boot Core Services + FastAPI AI Agent/RAG + Kafka + PostgreSQL (pgvector) + MinIO.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <div style={{ padding: 14, backgroundColor: "#F8FAFC", borderRadius: 6, border: "1px solid #E2E8F0" }}>
              <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>API GATEWAY</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{gatewayUrl}</div>
            </div>
            <div style={{ padding: 14, backgroundColor: "#F8FAFC", borderRadius: 6, border: "1px solid #E2E8F0" }}>
              <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>AI SERVICE SWAGGER</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>http://localhost:8084/docs</div>
            </div>
            <div style={{ padding: 14, backgroundColor: "#F8FAFC", borderRadius: 6, border: "1px solid #E2E8F0" }}>
              <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600 }}>MINIO OBJECT STORAGE</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>http://localhost:9001</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
