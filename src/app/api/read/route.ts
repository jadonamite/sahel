import { groqKey } from "../../../config";
import { pdfText, readImage, readText } from "../../../server/read";

export const runtime = "nodejs";
export const maxDuration = 60;
const MAX_BYTES = 4 * 1024 * 1024;
const IMAGE = /^image\/(jpeg|png|webp)$/;

const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

// Reads a supplier quote from a photo, a PDF or pasted text. Nothing is stored.
export async function POST(request: Request) {
  let form: FormData;
  try { form = await request.formData(); } catch { return fail("Send the quote again.", 400); }
  const file = form.get("file");
  const pasted = typeof form.get("text") === "string" ? String(form.get("text")).trim() : "";
  try {
    const key = groqKey();
    let read;
    if (file instanceof Blob && file.size > 0) {
      if (file.size > MAX_BYTES) return fail("That file is over 4 MB. Send a smaller photo or the PDF itself.", 413);
      const bytes = await file.arrayBuffer();
      if (file.type === "application/pdf") {
        const text = await pdfText(bytes);
        if (text.length < 20) return fail("This PDF is a scan without selectable text. Send a photo of the page instead.", 422);
        read = await readText(text, key);
      } else if (IMAGE.test(file.type)) {
        read = await readImage(bytes, file.type, key);
      } else {
        return fail("Send a photo, PDF or paste the supplier's message.", 415);
      }
    } else if (pasted.length >= 10) {
      read = await readText(pasted, key);
    } else {
      return fail("Send a photo, PDF or paste the supplier's message.", 400);
    }
    if (read.lines.length === 0) return fail("No priced products were found. Check that this is the quotation or enter the details by hand.", 422);
    return Response.json({ read }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail("Sahel couldn't read that just now. Try again or enter the details by hand.", 503);
  }
}
