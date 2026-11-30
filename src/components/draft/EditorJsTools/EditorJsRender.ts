export function editorJsToHtml(blocks: any[]) {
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

    .document-container, .container {
      max-width: 1000px;
      margin: 0 auto;
      background: white;
      padding: 60px 50px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      border-radius: 8px;
    }

    h1 {
      font-size: 28px;
      font-weight: 700;
      margin: 30px 0 20px 0;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    h2, h3, h4 {
      text-align: left;
      text-transform: uppercase;
      margin: 20px 0 10px 0;
    }

    h2 {
      font-size: 22px;
      font-weight: 600;
      padding-bottom: 10px;
    }

    h3 {
      font-size: 18px;
      font-weight: 600;
    }

    h4 {
      font-size: 16px;
      font-weight: 600;
    }

    p {
      margin: 12px 0;
      text-align: justify;
      font-size: 15px;
      line-height: 1.8;
    }

    p.center {
      text-align: center;
    }

    ol,
    ul {
      margin: 20px 0 20px 30px;
    }

    li {
      margin: 10px 0;
      padding-left: 10px;
      text-align: justify;
      line-height: 1.8;
      font-size: 15px;
    }

    .text-center { text-align: center; }
    .text-left { text-align: left; }
    .indent-1 { margin-left: 20px; }
    .indent-2 { margin-left: 40px; }

    /* Print styles */
    @media print {
      body {
        padding: 0;
        margin: 60px;
        background: #fff;
        font-size: 12pt;
        line-height: 1.4;
      }

      .document-container, .container {
        box-shadow: none;
        padding: 0;
        max-width: 100%;
        width: 100%;
      }

      h1,
      h2,
      h3,
      h4 {
        page-break-after: avoid;
        page-break-inside: avoid;
        orphans: 2;
        widows: 2;
      }

      p,
      li,
      blockquote {
        page-break-inside: avoid;
      }

      a::after {
        content: " (" attr(href) ")";
        font-size: 90%;
      }

      img {
        max-width: 100%;
        height: auto;
        page-break-inside: avoid;
      }

      table {
        page-break-inside: auto;
        border-collapse: collapse;
        width: 100%;
      }

      tr {
        page-break-inside: avoid;
        page-break-after: auto;
      }

      th,
      td {
        border: 1px solid #000;
        padding: 4px;
      }

      .no-print {
        display: none !important;
      }
    }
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
        data.items.forEach((item:any) => {
          if (!item) return;
          const itemText = typeof item === "string" ? item : item.content || "";
          html += `<li>${preserveInlineFormatting(itemText)}`;
          if (item.items && item.items.length > 0) {
            html += renderNestedList(item.items, data.style);
          }
          html += "</li>";
        });
        html += `</${listTag}>`;
        break;
      }
      case "table": {
        if (data && data.content && Array.isArray(data.content)) {
          const hasHeader = data.withHeadings || false;

          html += `<table class="${classStr}" border="1" cellspacing="0" cellpadding="6" style="border-collapse: collapse; width: 100%;">`;

          data.content.forEach((row:any, rowIndex:any) => {
            html += "<tr>";

            row.forEach((cell:any) => {
              const tag = hasHeader && rowIndex === 0 ? "th" : "td";
              html += `<${tag}>${preserveInlineFormatting(cell)}</${tag}>`;
            });

            html += "</tr>";
          });

          html += "</table>";
        }
        break;
      }

      default:
        if (data.text) html += `<p class="${classStr}">${content}</p>`;
    }
  });

  html += "</div></body></html>";
  return html;
}

function renderNestedList(items: any[], style: "ordered" | "unordered") {
  if (!items || !items.length) return "";
  const listTag = style === "ordered" ? "ol" : "ul";
  let html = `<${listTag}>`;
  items.forEach((item) => {
    if (!item) return;
    const text = typeof item === "string" ? item : item.content || "";
    html += `<li>${preserveInlineFormatting(text)}`;
    if (item.items && item.items.length > 0) {
      html += renderNestedList(item.items, style);
    }
    html += "</li>";
  });
  html += `</${listTag}>`;
  return html;
}

function preserveInlineFormatting(text: string | undefined | null) {
  if (!text) return "";

  const allowedTags = [
    "b",
    "strong",
    "i",
    "em",
    "u",
    "a",
    "code",
    "mark",
    "sub",
    "sup",
  ];

  text = text.replace(/<span[^>]*>/gi, "");
  text = text.replace(/<\/span>/gi, "");

  let result = text.replace(/&/g, "&amp;");

  result = result.replace(/<([^>]+)>/g, (match, tagContent) => {
    const tagName = tagContent.split(" ")[0].replace("/", "").toLowerCase();

    return allowedTags.includes(tagName)
      ? `<${tagContent}>`
      : match.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  });

  return result;
}
