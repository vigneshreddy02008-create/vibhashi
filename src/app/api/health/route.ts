import { Pool } from "pg";
import { NextResponse } from "next/server";

export async function GET() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return NextResponse.json(
      { status: "error", message: "DATABASE_URL not set" },
      { status: 500 }
    );
  }

  // Test 1: Try pg Pool direct connection
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });

  try {
    const result = await pool.query("SELECT 1 as connected");
    const dbVersion = await pool.query("SELECT version()");

    return NextResponse.json({
      status: "ok",
      database: "connected",
      test: result.rows[0],
      version: dbVersion.rows[0].version.substring(0, 50),
      url_details: {
        host: databaseUrl.includes("@") ? databaseUrl.split("@")[1].split(":")[0] : "unknown",
        has_password: databaseUrl.includes(":"),
        port: databaseUrl.includes(":") && databaseUrl.includes("@") 
          ? databaseUrl.split("@")[1].split(":")[1]?.split("/")[0] || "default"
          : "unknown",
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "error",
        message: error.message,
        url_details: {
          host: databaseUrl.includes("@") ? databaseUrl.split("@")[1].split(":")[0] : "unknown",
          port: databaseUrl.includes(":") && databaseUrl.includes("@") 
            ? databaseUrl.split("@")[1].split(":")[1]?.split("/")[0] || "default"
            : "unknown",
        },
      },
      { status: 500 }
    );
  } finally {
    await pool.end();
  }
}
