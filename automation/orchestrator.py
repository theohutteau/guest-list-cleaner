import base64
import json
import os
from dataclasses import dataclass

import requests
from openai import OpenAI


@dataclass
class Config:
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    github_token: str = os.getenv("GITHUB_TOKEN", "")
    github_owner: str = os.getenv("GITHUB_OWNER", "")
    github_repo: str = os.getenv("GITHUB_REPO", "")
    github_branch: str = os.getenv("GITHUB_BRANCH", "main")
    target_path: str = os.getenv("TARGET_PATH", "generated-tools/rsvp-recap-builder.html")
    model: str = os.getenv("OPENAI_MODEL", "gpt-5.4")


PROMPT = """
You are an expert front-end developer building tiny premium tools for fashion, PR and event operations teams.

Build a single self-contained HTML file for a micro-product called "RSVP Recap Builder".

Requirements:
- Elegant premium design suitable for luxury/fashion-adjacent workflows.
- Tool purpose: paste messy RSVP lines and generate a clean structured recap.
- Input: one large textarea with sample placeholder text.
- Output 1: a structured JSON block.
- Output 2: a concise visual summary (counts by status such as confirmed, pending, declined, waiting list).
- Include buttons for parsing, loading an example, and copying JSON.
- Everything must be in one HTML file.
- No external libraries.
- Use only HTML, CSS and JavaScript.
- Return only raw HTML.
""".strip()


def generate_html(config: Config) -> str:
    client = OpenAI(api_key=config.openai_api_key)
    response = client.responses.create(
        model=config.model,
        input=PROMPT,
    )
    html = response.output_text.strip()
    if not html.lower().startswith("<!doctype html") and "<html" not in html.lower():
        raise RuntimeError("Model did not return HTML.")
    return html


def github_request(config: Config, method: str, url: str, **kwargs):
    headers = kwargs.pop("headers", {})
    headers.update(
        {
            "Authorization": f"Bearer {config.github_token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
    )
    response = requests.request(method, url, headers=headers, timeout=30, **kwargs)
    return response


def get_existing_file_sha(config: Config) -> str | None:
    url = (
        f"https://api.github.com/repos/{config.github_owner}/{config.github_repo}"
        f"/contents/{config.target_path}?ref={config.github_branch}"
    )
    response = github_request(config, "GET", url)
    if response.status_code == 404:
        return None
    response.raise_for_status()
    return response.json()["sha"]


def upsert_file(config: Config, content: str) -> None:
    sha = get_existing_file_sha(config)
    url = f"https://api.github.com/repos/{config.github_owner}/{config.github_repo}/contents/{config.target_path}"
    payload = {
        "message": f"Update {config.target_path} via OpenAI orchestrator",
        "content": base64.b64encode(content.encode("utf-8")).decode("utf-8"),
        "branch": config.github_branch,
    }
    if sha:
        payload["sha"] = sha

    response = github_request(config, "PUT", url, data=json.dumps(payload))
    response.raise_for_status()


def validate_config(config: Config) -> None:
    missing = [
        name
        for name, value in config.__dict__.items()
        if name in {"openai_api_key", "github_token", "github_owner", "github_repo"} and not value
    ]
    if missing:
        raise RuntimeError(f"Missing required environment variables: {', '.join(missing)}")


if __name__ == "__main__":
    cfg = Config()
    validate_config(cfg)
    print("Generating HTML with OpenAI...")
    html = generate_html(cfg)
    print(f"Pushing {cfg.target_path} to GitHub...")
    upsert_file(cfg, html)
    print("Done. If your repo is connected to Vercel, a new deployment should start automatically.")
