import "server-only";
/**
 * Accounts, sessions and saved progress, stored in the team's Neon Postgres
 * (tables created by db/002_pivot_accounts.sql). Uses the shared `sql` client,
 * which talks to Neon over HTTPS. Callers use only the `queries` object below.
 */
import { sql } from "@/lib/db";

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export const queries = {
  userByEmail: async (email: string): Promise<UserRow | undefined> => {
    const rows = await sql`select id, email, password_hash, created_at from pivot_users where email = ${email}`;
    return rows[0] as UserRow | undefined;
  },
  insertUser: async (u: UserRow) => {
    await sql`insert into pivot_users (id, email, password_hash, created_at) values (${u.id}, ${u.email}, ${u.password_hash}, ${u.created_at})`;
  },
  insertSession: async (tokenHash: string, userId: string, expiresAt: number) => {
    await sql`insert into pivot_sessions (token_hash, user_id, expires_at) values (${tokenHash}, ${userId}, ${expiresAt})`;
  },
  userBySession: async (tokenHash: string): Promise<{ id: string; email: string } | undefined> => {
    const rows = await sql`
      select u.id, u.email from pivot_sessions s join pivot_users u on u.id = s.user_id
      where s.token_hash = ${tokenHash} and s.expires_at > ${Date.now()}`;
    return rows[0] as { id: string; email: string } | undefined;
  },
  deleteSession: async (tokenHash: string) => {
    await sql`delete from pivot_sessions where token_hash = ${tokenHash}`;
  },
  purgeExpiredSessions: async () => {
    await sql`delete from pivot_sessions where expires_at <= ${Date.now()}`;
  },
  getState: async (userId: string): Promise<{ json: string; updated_at: string } | undefined> => {
    const rows = await sql`select json, updated_at::text as updated_at from pivot_app_state where user_id = ${userId}`;
    return rows[0] as { json: string; updated_at: string } | undefined;
  },
  putState: async (userId: string, json: string) => {
    await sql`
      insert into pivot_app_state (user_id, json, updated_at) values (${userId}, ${json}, now())
      on conflict (user_id) do update set json = excluded.json, updated_at = excluded.updated_at`;
  },
  deleteUser: async (userId: string) => {
    await sql`delete from pivot_users where id = ${userId}`; // sessions + app_state cascade
  },
};
