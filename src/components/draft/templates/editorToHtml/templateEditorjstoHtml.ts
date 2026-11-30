export function templateEditorBlocksToHtml(blocks: any[]) {
  const styles = `
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Times New Roman', serif;
      line-height: 1.6;
      color: #333;
      background: #FAFAFA;
      padding: 40px 20px;
    }
    .document-container {
      max-width: 1000px;
      margin: 0 auto;
      background: white;
      padding: 60px 50px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      border-radius: 8px;
    }
    .text-center { text-align: center; }
    .text-left { text-align: left; }
    .indent-1 { margin-left: 20px; }
    .indent-2 { margin-left: 40px; }
  </style>
`;

  let html =
    "<!DOCTYPE html>\n<html>" +
    styles +
    "<body><div class='document-container'>";

  blocks.forEach((block) => {
    const { type, data, tunes } = block;

    const alignment =
      tunes?.customAlignmentTune?.alignment ||
      data?.tunes?.customAlignmentTune?.alignment ||
      "left";

    const indent =
      tunes?.customIndentTune?.indent ||
      data?.tunes?.customIndentTune?.indent ||
      0;

    const alignClass = alignment === "center" ? "text-center" : "text-left";
    const indentClass = indent > 0 ? `indent-${indent}` : "";
    const classStr = `${alignClass} ${indentClass}`.trim();

    const content = preserveInlineFormatting(data.text);

    switch (type) {
      case "header": {
        const level = data.level || 2;
        html += `<h${level} class="${classStr}">${content}</h${level}>`;
        break;
      }
      case "paragraph":
        html += `<p class="${classStr}">${content}</p>`;
        break;
      case "list": {
        const listTag = data.style === "ordered" ? "ol" : "ul";
        html += `<${listTag} class="${classStr}">`;

        data.items.forEach((item: any) => {
          if (!item) return;
          const itemText = typeof item === "string" ? item : item.content || "";
          html += `<li>${preserveInlineFormatting(itemText)}</li>`;
        });

        html += `</${listTag}>`;
        break;
      }
      default:
        if (data.text) html += `<p class="${classStr}">${content}</p>`;
    }
  });

  html += "</div></body></html>";

  // Normalize
  html = normalizeHtml(html);

  return html;
}

/* -----------------------------------------------------
   🔥 FIXED: Missing Function – Add this back
   ----------------------------------------------------- */
function preserveInlineFormatting(text: string | undefined | null): string {
  if (!text) return "";

  let safe = text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*".*?"/gi, "")
    .replace(/javascript:/gi, "");

  return safe.replace(
    /<(\/)?([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g,
    (match, closing, tagName, attributes) => {
      const allowed = [
        "b",
        "strong",
        "i",
        "em",
        "u",
        "ins",
        "s",
        "strike",
        "del",
        "sub",
        "sup",
        "a",
        "code",
        "mark",
        "span",
        "br",
      ];

      const lowerTag = tagName.toLowerCase();
      if (!allowed.includes(lowerTag)) {
        return "&lt;" + (closing || "") + tagName + attributes + "&gt;";
      }

      if (lowerTag === "br") return "<br />";

      const cleanAttrs = attributes
        .replace(/javascript:/gi, "")
        .replace(/on\w+\s*=\s*['"][^'"]*['"]/gi, "");

      return `<${closing || ""}${tagName}${cleanAttrs}>`;
    }
  );
}

/* -----------------------------------------------------
   🔥 Normalize HTML (fix broken spans)
   ----------------------------------------------------- */
function normalizeHtml(html: string): string {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  return wrapper.innerHTML;
}
