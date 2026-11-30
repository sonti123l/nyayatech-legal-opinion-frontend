export const checkSpans = (
  originalFieldWithoutBrackets: string,
  newKey: string,
  outputDataParam: any,
  originalSelectedText: string
) => {
  if (!outputDataParam?.blocks) return outputDataParam;

  const newOutput = JSON.parse(JSON.stringify(outputDataParam));

  const selectedText = originalSelectedText.trim();
  const cleanKey = originalFieldWithoutBrackets.trim();

  const createSpanHTML = (key: string) =>
    `<span data-field="${key}" missing-field="true" field-type="text">[${key}]</span>`;

  const spanSelector = `span[data-field="${cleanKey}"]`;

  let spanExists = false;

  for (const block of newOutput.blocks) {
    const html = block?.data?.text ?? "";

    if (typeof html === "string" && html.includes(`data-field="${cleanKey}"`)) {
      spanExists = true;
      break;
    }
    if (Array.isArray(block?.data?.items)) {
      for (const it of block.data.items) {
        if (typeof it === "string" && it.includes(`data-field="${cleanKey}"`)) {
          spanExists = true;
          break;
        }
      }
    }
  }

  newOutput.blocks = newOutput.blocks.map((block: any) => {
    const d = block.data;

    const updateSpan = (html: string) =>
      html.replace(new RegExp(spanSelector, "g"), (match) => {
        return `span data-field="${newKey}"`;
      });

    if (spanExists) {
      if (typeof d?.text === "string") {
        return {
          ...block,
          data: {
            ...d,
            text: d.text.replace(
              new RegExp(
                `<span[^>]*data-field=["']${cleanKey}["'][^>]*>.*?<\\/span>`,
                "gi"
              ),
              createSpanHTML(newKey)
            ),
          },
        };
      }

      if (Array.isArray(d?.items)) {
        const items = d.items.map((item: string) =>
          typeof item === "string"
            ? item.replace(
                new RegExp(
                  `<span[^>]*data-field=["']${cleanKey}["'][^>]*>.*?<\\/span>`,
                  "gi"
                ),
                createSpanHTML(newKey)
              )
            : item
        );
        return { ...block, data: { ...d, items } };
      }

      return block;
    }

    const wrapSelected = (html: string) => {
      if (!html.includes(selectedText)) return html;
      return html.replace(selectedText, createSpanHTML(newKey));
    };

    if (typeof d?.text === "string") {
      return {
        ...block,
        data: { ...d, text: wrapSelected(d.text) },
      };
    }

    if (Array.isArray(d?.items)) {
      const items = d.items.map((item: string) =>
        typeof item === "string" ? wrapSelected(item) : item
      );
      return { ...block, data: { ...d, items } };
    }

    return block;
  });

  return newOutput;
};
