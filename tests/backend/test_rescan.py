import pytest
from httpx import AsyncClient, ASGITransport
from server import app

@pytest.mark.asyncio
async def test_rescan():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        response = await ac.post("/api/rescan")
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert "added" in data
        assert "failed" in data
