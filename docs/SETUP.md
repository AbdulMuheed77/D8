# Setup checklist

## Run the Phase 1 preview

1. Install Node.js 20.9 or newer.
2. Open a terminal in `qalamgah-academy`.
3. Run `npm install` if dependencies are not present.
4. Run `npm run dev` and open `http://localhost:3000/dev/ui`.

## Production services (not configured yet)

The owner must create accounts and supply credentials before these integrations can be enabled: Supabase (database, auth, storage, vector search), a Pakistan-supported hosted payment provider, a signed-stream video provider, transactional email, and an AI provider. Keep their credentials in deployment environment variables and use `.env.example` as the variable-name checklist. Never put real keys in source control or chat.

The gateway, video, email, and AI integrations must remain unavailable in production until a real provider is configured. Development adapters must be labelled test mode and must reject production use.
