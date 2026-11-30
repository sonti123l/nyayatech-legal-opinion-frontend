export function convertHtmlToEditorJs(htmlStringData: string) {
  if (!htmlStringData)
    return { time: Date.now(), blocks: [], version: "2.29.1" };

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlStringData, "text/html");
  const blocks: any[] = [];

  const getTunes = (node: HTMLElement) => {
    const parentClass = node.parentElement?.className ?? "";
    let alignment = "left";
    let indent = 0;

    if (
      ["court", "case-info"].includes(parentClass) ||
      ["h1", "h2"].includes(node.tagName.toLowerCase())
    ) {
      alignment = "center";
    } else if (parentClass === "signature") {
      alignment = "right";
    } else if (parentClass === "prayer") {
      indent = 15;
    } else if (["ol", "ul"].includes(node.tagName.toLowerCase())) {
      indent = 25;
    }

    return {
      customAlignmentTune: { alignment },
      customIndentTune: { indent },
    };
  };

const processNode = (node: Node) => {
  if (node.nodeType === Node.TEXT_NODE) return;
  const el = node as HTMLElement;
  const tag = el.tagName?.toLowerCase();

  if (tag === "div") {
    const cleaned = el.innerHTML.trim();

    const hasBlockChild = Array.from(el.children).some((child) =>
      ["p", "h1", "h2", "h3", "ul", "ol", "table", "span"].includes(child.tagName.toLowerCase())
    );

    if (!hasBlockChild && cleaned.length > 0) {
      blocks.push({
        type: "paragraph",
        data: {
          text: cleaned,
          tunes: getTunes(el),
        },
      });
      return;
    }

    el.childNodes.forEach(processNode);
    return;
  }

  switch (tag) {
    case "h1":
    case "h2":
    case "h3":
      blocks.push({
        type: "header",
        data: {
          text: el.innerHTML.trim(),
          level: tag === "h1" ? 1 : tag === "h2" ? 2 : 3,
          tunes: getTunes(el),
        },
      });
      return;

    case "p":
      if (el.innerHTML.trim()) {
        blocks.push({
          type: "paragraph",
          data: {
            text: el.innerHTML.trim(),
            tunes: getTunes(el),
          },
        });
      }
      return;

    case "ol":
    case "ul": {
      const items = Array.from(el.children)
        .filter((c) => c.tagName.toLowerCase() === "li")
        .map((li) => (li as HTMLElement).innerHTML.trim());

      blocks.push({
        type: "list",
        data: {
          style: tag === "ol" ? "ordered" : "unordered",
          items,
          tunes: {
            customAlignmentTune: { alignment: "left" },
            customIndentTune: { indent: 25 },
          },
        },
      });
      return;
    }

    case "table": {
      const withHeadings = !!el.querySelector("thead");
      const content: string[][] = [];

      const thead = el.querySelector("thead");
      if (thead) {
        content.push(
          Array.from(thead.querySelectorAll("th")).map((th) =>
            th.innerHTML.trim()
          )
        );
      }

      const tbody = el.querySelector("tbody") ?? el;
      tbody.querySelectorAll("tr").forEach((tr) => {
        content.push(
          Array.from(tr.children).map((c) =>
            (c as HTMLElement).innerHTML.trim()
          )
        );
      });

      blocks.push({
        type: "table",
        data: { withHeadings, content },
      });
      return;
    }

    default:
      el.childNodes.forEach(processNode);
  }
};


  doc.body.childNodes.forEach(processNode);

  return { time: Date.now(), blocks, version: "2.29.1" };
}