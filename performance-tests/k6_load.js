import http from "k6/http";
import { check, group, sleep } from "k6";

export const options = {
  stages: [
    { duration: "15s", target: 5 },
    { duration: "30s", target: 20 },
    { duration: "30s", target: 50 },
    { duration: "15s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
  },
};

const GATEWAY_URL = __ENV.GATEWAY_URL || "http://localhost:8080";

export default function () {
  group("Gateway & Identity JWKS", () => {
    const gw = http.get(`${GATEWAY_URL}/actuator/health`);
    check(gw, { "gateway health 200": (r) => r.status === 200 });

    const jwks = http.get(`${GATEWAY_URL}/.well-known/jwks.json`);
    check(jwks, { "jwks 200": (r) => r.status === 200 });
  });

  group("Core Microservices via Gateway", () => {
    const courses = http.get(`${GATEWAY_URL}/api/v1/courses`);
    check(courses, { "courses 200": (r) => r.status === 200 });

    const groups = http.get(`${GATEWAY_URL}/api/v1/questions/groups`);
    check(groups, { "question groups 200": (r) => r.status === 200 });

    const aiHealth = http.get(`${GATEWAY_URL}/api/v1/ai/health`);
    check(aiHealth, { "ai health via gateway 200": (r) => r.status === 200 });
  });

  sleep(0.5);
}

