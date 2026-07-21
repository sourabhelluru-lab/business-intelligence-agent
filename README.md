# Monday.com Business Intelligence Agent

## Overview

The Monday.com Business Intelligence Agent is an AI-powered analytics application that enables founders and executives to ask business questions in natural language and receive meaningful insights from live monday.com data.

The application dynamically retrieves information from multiple monday.com boards, processes and cleans the data, and uses Google's Gemini AI to generate business intelligence instead of simply displaying raw records.

---

## Live Demo

Deployment:
https://business-intelligence-agent-nu.vercel.app

GitHub Repository:
https://github.com/sourabhelluru-lab/business-intelligence-agent

---

## Features

- Natural language business queries
- Live monday.com integration
- AI-generated business insights
- Cross-board analysis
- Executive dashboard
- Revenue and pipeline analysis
- Work order analytics
- Interactive charts
- Data cleaning and normalization
- Graceful handling of missing values

---

## Tech Stack

Frontend
- React
- TypeScript
- Tailwind CSS
- TanStack Start
- Framer Motion
- Recharts

Backend
- TanStack Start Server Routes
- Monday.com GraphQL API
- Google Gemini API

Deployment
- Vercel

---

## Architecture

```
User
   │
   ▼
React Frontend
   │
   ▼
TanStack Start Server
   │
   ├────────► Monday.com API
   │               │
   │               ▼
   │        Deals Board
   │        Work Orders Board
   │
   ▼
Data Processing Layer
   │
   ▼
Gemini AI
   │
   ▼
Business Insights
```

---

## Monday.com Configuration

1. Create two monday.com boards:
   - Deals
   - Work Orders

2. Import the provided CSV files into their respective boards.

3. Generate a Monday.com API Token.

4. Configure the environment variables.

---

## Environment Variables

Create a `.env` file:

```env
MONDAY_API_TOKEN=your_monday_api_token
GEMINI_API_KEY=your_gemini_api_key
```

---

## Installation

```bash
git clone https://github.com/sourabhelluru-lab/business-intelligence-agent.git

cd business-intelligence-agent

npm install

npm run dev
```

---

## Key Functionalities

- Dynamic data retrieval from monday.com
- Backend data normalization
- Missing value handling
- Cross-board business analysis
- AI-powered conversational interface
- Executive reporting dashboard
- Interactive visual analytics

---

## Future Improvements

- Authentication and user roles
- Scheduled executive reports
- Export reports as PDF/Excel
- Caching for improved performance
- Advanced KPI dashboards
- Multi-board support

---

## Author

Sourabh Elluru
