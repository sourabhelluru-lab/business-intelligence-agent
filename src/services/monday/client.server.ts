/**
 * monday.com GraphQL client.
 * Fetches raw board items for the Deals and Work Orders boards by name.
 * Nothing here mutates monday data.
 */

const MONDAY_ENDPOINT = "https://api.monday.com/v2";
const API_VERSION = "2024-01";

export interface RawColumnValue {
  id: string;
  title: string;
  type: string;
  text: string | null;
  value: string | null;
}

export interface RawItem {
  id: string;
  name: string;
  columns: Record<string, RawColumnValue>;
}

export interface RawBoard {
  id: string;
  name: string;
  items: RawItem[];
}

interface MondayGraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
  error_message?: string;
}

async function mondayFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const token = process.env.MONDAY_API_TOKEN;
  if (!token) {
    throw new Error("MONDAY_API_TOKEN is not configured on the server.");
  }

  const res = await fetch(MONDAY_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
      "API-Version": API_VERSION,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`monday.com API HTTP ${res.status}: ${body.slice(0, 200)}`);
  }

  const json = (await res.json()) as MondayGraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(`monday.com API error: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  if (!json.data) {
    throw new Error(json.error_message ?? "monday.com API returned no data");
  }
  return json.data;
}

interface BoardsListResponse {
  boards: Array<{ id: string; name: string }>;
}

async function findBoardIdByName(name: string): Promise<string> {
  const target = name.trim().toLowerCase();
  // page through workspaces via limit=500 which is monday's max
  const data = await mondayFetch<BoardsListResponse>(
    `query { boards(limit: 500) { id name } }`,
  );
  const exact = data.boards.find((b) => b.name.trim().toLowerCase() === target);
  if (exact) return exact.id;
  const partial = data.boards.find((b) => b.name.trim().toLowerCase().includes(target));
  if (partial) return partial.id;
  throw new Error(`monday.com board "${name}" was not found in this workspace.`);
}

interface ItemsPageResponse {
  boards: Array<{
    id: string;
    name: string;
    items_page: {
      cursor: string | null;
      items: Array<{
        id: string;
        name: string;
        column_values: Array<{
          id: string;
          type: string;
          text: string | null;
          value: string | null;
          column: { title: string };
        }>;
      }>;
    };
  }>;
}

interface NextPageResponse {
  next_items_page: {
    cursor: string | null;
    items: ItemsPageResponse["boards"][number]["items_page"]["items"];
  };
}

async function fetchBoardItems(boardId: string): Promise<RawBoard> {
  const first = await mondayFetch<ItemsPageResponse>(
    `query ($boardId: [ID!], $limit: Int!) {
      boards(ids: $boardId) {
        id
        name
        items_page(limit: $limit) {
          cursor
          items {
            id
            name
            column_values {
              id
              type
              text
              value
              column { title }
            }
          }
        }
      }
    }`,
    { boardId: [boardId], limit: 100 },
  );

  const board = first.boards[0];
  if (!board) throw new Error(`Board ${boardId} returned no data.`);

  const allItems: ItemsPageResponse["boards"][number]["items_page"]["items"] = [
    ...board.items_page.items,
  ];
  let cursor = board.items_page.cursor;
  let guard = 0;
  while (cursor && guard < 50) {
    const next = await mondayFetch<NextPageResponse>(
      `query ($cursor: String!, $limit: Int!) {
        next_items_page(cursor: $cursor, limit: $limit) {
          cursor
          items {
            id
            name
            column_values {
              id
              type
              text
              value
              column { title }
            }
          }
        }
      }`,
      { cursor, limit: 100 },
    );
    allItems.push(...next.next_items_page.items);
    cursor = next.next_items_page.cursor;
    guard += 1;
  }

  return {
    id: board.id,
    name: board.name,
    items: allItems.map((item) => {
      const columns: Record<string, RawColumnValue> = {};
      for (const cv of item.column_values) {
        columns[cv.column.title] = {
          id: cv.id,
          title: cv.column.title,
          type: cv.type,
          text: cv.text,
          value: cv.value,
        };
      }
      return { id: item.id, name: item.name, columns };
    }),
  };
}

export async function fetchBoardByName(name: string): Promise<RawBoard> {
  const id = await findBoardIdByName(name);
  return fetchBoardItems(id);
}
