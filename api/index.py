from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import httpx
import asyncio
import os
from mangum import Mangum

load_dotenv()

app = FastAPI(title="Trello Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

TRELLO_API_KEY = os.environ.get("TRELLO_API_KEY", "")
TRELLO_TOKEN  = os.environ.get("TRELLO_TOKEN", "")
BASE_URL      = "https://api.trello.com/1"
AUTH          = {"key": TRELLO_API_KEY, "token": TRELLO_TOKEN}

# Parse TRELLO_BOARDS="id1:Name1,id2:Name2"
def _parse_boards() -> list[dict]:
    raw = os.environ.get("TRELLO_BOARDS", "")
    if not raw:
        # fallback: single board from old env var
        bid = os.environ.get("TRELLO_BOARD_ID", "")
        return [{"id": bid, "name": "Board"}] if bid else []
    boards = []
    for part in raw.split(","):
        part = part.strip()
        if ":" in part:
            bid, name = part.split(":", 1)
            boards.append({"id": bid.strip(), "name": name.strip()})
        elif part:
            boards.append({"id": part, "name": part})
    return boards

BOARDS = _parse_boards()


@app.get("/api/boards")
async def list_boards():
    """Return the list of configured boards (id + name)."""
    return BOARDS


@app.get("/api/board")
async def get_board_data(board_id: str = Query(default="")):
    if not TRELLO_API_KEY or not TRELLO_TOKEN:
        raise HTTPException(status_code=500, detail="Trello credentials not configured")

    # Resolve board id
    bid = board_id.strip()
    if not bid:
        if BOARDS:
            bid = BOARDS[0]["id"]
        else:
            raise HTTPException(status_code=400, detail="No board_id provided")

    async with httpx.AsyncClient(timeout=15) as client:
        lists_resp, cards_resp, board_resp, members_resp = await asyncio.gather(
            client.get(f"{BASE_URL}/boards/{bid}/lists", params=AUTH),
            client.get(
                f"{BASE_URL}/boards/{bid}/cards",
                params={**AUTH, "attachments": "true",
                        "fields": "name,idList,url,due,labels,badges,desc,idMembers"},
            ),
            client.get(f"{BASE_URL}/boards/{bid}", params={**AUTH, "fields": "name,url"}),
            client.get(f"{BASE_URL}/boards/{bid}/members",
                       params={**AUTH, "fields": "fullName,username,avatarUrl"}),
        )

    if lists_resp.status_code != 200:
        raise HTTPException(status_code=502,
            detail=f"Trello lists failed ({lists_resp.status_code}): {lists_resp.text}")
    if cards_resp.status_code != 200:
        raise HTTPException(status_code=502,
            detail=f"Trello cards failed ({cards_resp.status_code}): {cards_resp.text}")

    lists     = lists_resp.json()
    all_cards = cards_resp.json()
    board_info = board_resp.json() if board_resp.status_code == 200 else {"name": "Dashboard", "url": ""}

    # Build member lookup: id -> {fullName, username, avatarUrl}
    member_map: dict = {}
    if members_resp.status_code == 200:
        for m in members_resp.json():
            avatar = m.get("avatarUrl") or ""
            member_map[m["id"]] = {
                "fullName":  m.get("fullName", ""),
                "username":  m.get("username", ""),
                "avatarUrl": f"{avatar}/50.png" if avatar else "",
            }

    list_map = {
        lst["id"]: {"id": lst["id"], "name": lst["name"], "cards": [], "count": 0}
        for lst in lists
    }

    for card in all_cards:
        lid = card.get("idList")
        if lid in list_map:
            list_map[lid]["cards"].append({
                "id": card["id"],
                "name": card["name"],
                "url": card.get("url", ""),
                "due": card.get("due"),
                "labels": [l["name"] for l in card.get("labels", []) if l.get("name")],
                "attachments": card.get("badges", {}).get("attachments", 0),
                "description": bool(card.get("desc", "").strip()),
                "members": [
                    member_map[mid]
                    for mid in card.get("idMembers", [])
                    if mid in member_map
                ],
            })
            list_map[lid]["count"] += 1

    result_lists = list(list_map.values())
    total = sum(l["count"] for l in result_lists)

    # --- Build per-member stats ---
    # member_id -> {info, cards: [{name, list_name, url}]}
    member_stats: dict = {}
    list_name_map = {lst["id"]: lst["name"] for lst in lists}

    for lst_data in result_lists:
        for card in lst_data["cards"]:
            for m in card.get("members", []):
                mid = next(
                    (k for k, v in member_map.items()
                     if v["username"] == m["username"]), None
                )
                key = m["username"]
                if key not in member_stats:
                    member_stats[key] = {
                        "fullName":  m["fullName"],
                        "username":  m["username"],
                        "avatarUrl": m["avatarUrl"],
                        "card_count": 0,
                        "cards": [],
                    }
                member_stats[key]["card_count"] += 1
                member_stats[key]["cards"].append({
                    "name":      card["name"],
                    "list_name": lst_data["name"],
                    "url":       card["url"],
                })

    members_list = sorted(
        member_stats.values(),
        key=lambda x: x["card_count"],
        reverse=True,
    )

    def cnt(keyword: str) -> int:
        for l in result_lists:
            if keyword.lower() in l["name"].lower():
                return l["count"]
        return 0

    crm_added    = cnt("crm")
    lost         = cnt("lost")
    hold         = cnt("hold")
    first_msg    = cnt("first message")
    gift         = cnt("gift")
    not_feedback = cnt("not feedback")
    leads        = cnt("leads")
    low_follower = cnt("5k")
    active       = first_msg + gift + not_feedback

    conv_rate   = round(crm_added / total * 100, 1) if total else 0
    lost_rate   = round(lost / total * 100, 1) if total else 0
    active_rate = round(active / total * 100, 1) if total else 0
    health      = max(0, min(100, round(conv_rate * 1.5 - lost_rate * 0.5 + active_rate * 0.3)))

    return {
        "board": {"name": board_info.get("name", "Dashboard"), "url": board_info.get("url", "")},
        "lists": result_lists,
        "members": members_list,
        "kpis": {
            "total_in_pipeline": total,
            "leads_count": leads,
            "crm_added": crm_added,
            "crm_conversion_rate": conv_rate,
            "lost": lost,
            "lost_rate": lost_rate,
            "hold": hold,
            "active_pipeline": active,
            "active_rate": active_rate,
            "low_follower_count": low_follower,
            "pipeline_health_score": health,
        },
    }


@app.get("/api/health")
async def health():
    return {"status": "ok"}


handler = Mangum(app, lifespan="off")
