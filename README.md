# SlopZero

Detect the unnatural. SlopZero is a minimalist AI text detector built with Next.js and powered by Google Gemini 3. It helps writers identify and remove robotic language, overused words, and hallmark LLM patterns from their work.

## Features
- **Pattern Recognition**: Identifies common "slop" patterns (e.g., "In the ever-evolving landscape", "Not X. Not Y. Just Z.").
- **Slop Score**: A score from 0 to 100 for how much slop is in the writing, based on the patterns found and the length of the text. It does not say who wrote it.
- **Fixes**: Every match comes with the exact quote, why it is weak, and a suggested rewrite.

## Tech Stack
- Frontend: Next.js (App Router), React, Tailwind CSS v4, Motion (Framer Motion)
- Backend API: Next.js Serverless API Routes
- AI Model: Google Gemini via `@google/genai`

## Getting Started

1. Copy `.env.local.example` to `.env.local` and add your Gemini API Key:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
