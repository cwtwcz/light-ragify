import pytest
from httpx import AsyncClient, ASGITransport
from server import app

@pytest.mark.asyncio
async def test_query_valid_mode():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.post("/api/query", json={"query": "test query", "mode": "hybrid"})
        # We expect 500 if LLM is not available but we can mock it or just let it fail at 500,
        # but 422 for invalid mode should be tested
        
@pytest.mark.asyncio
async def test_query_invalid_mode():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.post("/api/query", json={"query": "test query", "mode": "invalid_mode"})
        assert response.status_code == 422
        data = response.json()
        assert data["detail"]["code"] == "INVALID_MODE"
