# The Video Machine — Deploy Guide

A live tool that takes a product URL and returns three shootable video ad briefs, each mapped stage by stage to The Video Ad Standard. Plan ~15 minutes.

## What's in this folder

- `index.html` — the app (editorial design, matches The Video Ad Standard PDF)
- `api/generate.js` — the secure backend. Holds your API key server-side. The Video Ad Standard is baked into the prompt, so every brief follows the framework.
- `vercel.json`, `package.json`, `.gitignore` — config

## What you need first

1. An Anthropic API key from console.anthropic.com (starts with `sk-ant-`). If you already made one for The Creative Machine, you can reuse the same key.
2. A GitHub account
3. A Vercel account (sign up with GitHub, free)

## Step 1: Put these files on GitHub

1. github.com, the + top right, New repository
2. Name it `video-machine`, Private, Create repository
3. Click "uploading an existing file"
4. Drag in ALL files including the `api` folder. Keep `api/generate.js` in its folder.
5. Commit changes

## Step 2: Deploy on Vercel

1. vercel.com, Add New, Project
2. Find `video-machine`, Import
3. Expand Environment Variables before deploying
4. Add: Name `ANTHROPIC_API_KEY`, Value your `sk-ant-...` key
5. Deploy

About a minute later you get a live URL.

## Step 3: Test before sending

Open the URL. Paste a real product description (not just the URL). Generate. You should get 3 full briefs in 30-60 seconds, each expandable to a 12-stage shot list with hooks, testimonial direction, music and pacing, and the production rules applied to that product.

If you see "Server is missing ANTHROPIC_API_KEY": the env variable did not save. Vercel project, Settings, Environment Variables, add it, then Deployments, redeploy the latest.

## Step 4: Send to Susan

Suggested framing:

> Built the tool that runs off The Video Ad Standard. Feed it any product, it returns three complete video ad briefs, shot by shot, with hooks, testimonial scripting and production direction. The framework on a page, turned into something a client can film from. Link: [url]

## Notes

- API key only ever on Vercel's servers, never in the browser. Safe to share the link.
- Each run costs a few cents of API usage on your Anthropic account. Each run is heavier than The Creative Machine because the briefs are long, so expect a slightly higher per-run cost and a 30-60s wait.
- The Video Ad Standard is hard-coded into the backend prompt. If you change the framework PDF, update the STANDARD block in `api/generate.js` to match.
- This is the sibling to The Creative Machine. Same deploy pattern, same security model.
