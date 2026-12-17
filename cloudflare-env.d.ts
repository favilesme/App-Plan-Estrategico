declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    SITE_OWNER_EMAIL?: string;
    OPENAI_API_KEY?: string;
    SPRINT10_PDF_QA_ENABLED?: string;
  }
}
