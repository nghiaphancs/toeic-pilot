import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 5,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500"],
  },
};

const GATEWAY_URL = __ENV.GATEWAY_URL || "http://localhost:8080";
const AI_URL = __ENV.AI_URL || "http://localhost:8084";

export default function () {
  const gwRes = http.get(`${GATEWAY_URL}/actuator/health`);
  check(gwRes, { "gateway health 200": (r) => r.status === 200 });

  const aiRes = http.get(`${AI_URL}/health`);
  check(aiRes, { "ai health 200": (r) => r.status === 200 });

  sleep(1);
}

