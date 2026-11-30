export function createNewSpans(
  originalFieldWithoutBrackets: string,
  newKey: string,
  outputDataParam: any
) {
  if (!outputDataParam) return outputDataParam;
  let type = "";
  let blockData = "";
  let labelData = "";
  const makeOriginalTextToLower =
    originalFieldWithoutBrackets.toLocaleLowerCase();

  const actualSpan = `<span data-field="${makeOriginalTextToLower}" missing-field=\"true\" field-type=\"text\">[${makeOriginalTextToLower}]</span>`;

  for (
    let outputBlock = 0;
    outputBlock < outputDataParam.blocks.length;
    outputBlock++
  ) {
    type = outputDataParam.blocks[outputBlock].type;
    blockData = outputDataParam.blocks[outputBlock].data.text;
    switch (type) {
      case "header":
        if (!blockData) continue;
        break;
      case "paragraph":
        if (!blockData) continue;
        if (blockData.includes(actualSpan)) {
          const dataFieldIndex = blockData.indexOf("data-field");
          const missingFieldIndex = blockData.indexOf("missing-field");
          if (missingFieldIndex !== -1 && dataFieldIndex !== -1) {
            labelData = blockData.slice(dataFieldIndex, missingFieldIndex);

            labelData = labelData.split("data-field=")[1].replace(/["']/g, "");
            if (labelData.trim() === makeOriginalTextToLower.trim()) {
              blockData = blockData.replaceAll(labelData.trim(), newKey);
              outputDataParam.blocks[outputBlock].data.text = blockData;

              return outputDataParam.blocks.map((block: any) => ({
                ...block,
                data: {
                  ...block.data,
                  text: [outputDataParam.blocks[outputBlock].data.text].join(
                    " "
                  ),
                },
              }));
            }
          }
        }
        break;
    }
  }

  return outputDataParam;
}
