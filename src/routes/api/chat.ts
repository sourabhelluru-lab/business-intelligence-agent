import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as { message?: unknown };
          const message = typeof body.message === "string" ? body.message.trim() : "";
          if (!message) {
            return Response.json(
              { reply: "Please enter a question so I can help." },
              { status: 400 },
            );
          }

          if (!process.env.MONDAY_API_TOKEN) {
            return Response.json({
              reply: "The monday.com API token is not configured on the server.",
            });
          }
          if (!process.env.GEMINI_API_KEY) {
            return Response.json({
              reply: "The Gemini API key is not configured on the server.",
            });
          }

          const { fetchBoardByName } = await import("@/services/monday/client.server");
          const { processDeals, processWorkOrders, combineQualityReports } = await import(
            "@/services/data/processor.server"
          );
          const { askGemini } = await import("@/services/gemini/client.server");

          const [dealsBoard, workOrdersBoard] = await Promise.all([
            fetchBoardByName("Deals").catch((err: Error) => {
              throw new Error(`Failed to load Deals board: ${err.message}`);
            }),
            fetchBoardByName("Work Orders").catch((err: Error) => {
              throw new Error(`Failed to load Work Orders board: ${err.message}`);
            }),
          ]);

          const dealsResult = processDeals(dealsBoard);
          const workOrdersResult = processWorkOrders(workOrdersBoard);
          const quality = combineQualityReports([
            { label: "Deals", ...dealsResult },
            { label: "Work Orders", ...workOrdersResult },
          ]);

          const reply = await askGemini({
            question: message,
            deals: dealsResult.records,
            workOrders: workOrdersResult.records,
            quality,
          });

          return Response.json({ reply });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          console.error("[api/chat] error:", message);
          return Response.json(
            { reply: `Sorry — I couldn't complete that request. ${message}` },
            { status: 200 },
          );
        }
      },
    },
  },
});
