from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint() -> None:
    client = TestClient(app)
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_ready_endpoint_returns_checks_structure() -> None:
    client = TestClient(app)
    resp = client.get("/ready")
    assert resp.status_code in (200, 503)
    body = resp.json()
    assert "checks" in body
    assert set(body["checks"].keys()) == {"postgres", "redis", "storage"}
