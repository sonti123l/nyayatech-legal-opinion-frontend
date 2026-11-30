export const deleteFieldsFromFieldsAndEditor = (outputBlocks: any) => {
  if (!outputBlocks) {
    return;
  }

  let labelData = "";
  let missingFieldIndex = 0;
  let dataFieldIndex = 0;
  let filledFieldIndex = 0;
  let spans = [];
  let fieldLabelData = "";

  const collectSpans = (blockText: string, spanBlocksFields: string[]) => {
    spans = blockText.split("<span");
    for (let eachSpan = 0; eachSpan < spans.length; eachSpan++) {
      missingFieldIndex = spans[eachSpan].indexOf("missing-field");
      filledFieldIndex = spans[eachSpan].indexOf("field-type");

      dataFieldIndex = spans[eachSpan].indexOf("data-field");
      if (!spans[eachSpan].split("data-field=")[1]) {
        continue;
      } else {
        const dataFieldString = spans[eachSpan]
          .split("data-field=")[1]
          .split('"');
        labelData = dataFieldString[1];
        spanBlocksFields.push(labelData);
      }
    }
  };

  const blocks = outputBlocks.blocks;
  const separateBlocks = () => {
    let spanBlocksFields: string[] = [];

    blocks.map((eachBlock: any) => {
      const blockText = eachBlock.data.text;
      const type = eachBlock.type;

      switch (type) {
        case "paragraph":
          if (blockText.includes("<span")) {
            collectSpans(blockText, spanBlocksFields);
          }
          break;
        case "header":
          if (blockText.includes("<span")) {
            collectSpans(blockText, spanBlocksFields);
          }
          break;
        case "list":
          const listBlockTextArray = eachBlock.data.items;
          const style = eachBlock.data.style;

          if (listBlockTextArray.length > 0 && style === "unordered") {
            const checkSpansInList = () =>
              listBlockTextArray.map((listItem: any) => {
                if (listItem.content.includes("<span")) {
                  collectSpans(listItem.content, spanBlocksFields);
                }
              });

            checkSpansInList();
          } else if (listBlockTextArray.length > 0 && style === "ordered") {
            const checkSpansInList = () =>
              listBlockTextArray.map((listItem: any) => {
                if (listItem.content.includes("<span")) {
                  collectSpans(listItem.content, spanBlocksFields);
                }
              });

            checkSpansInList();
          }
          break;
        case "table":
          const tableBlockTextArray = eachBlock.data.content;

          if (tableBlockTextArray.length > 0) {
            const checkSpansInList = () =>
              tableBlockTextArray.map((tableItem: any) => {
                for (
                  let checkTable = 0;
                  checkTable < tableItem.length;
                  checkTable++
                ) {
                  if (tableItem[checkTable].includes("<span")) {
                    collectSpans(tableItem[checkTable], spanBlocksFields);
                  }
                }
              });

            checkSpansInList();
          }
          break;
        default:
          break;
      }
    });
    return spanBlocksFields;
  };

  const spanReturned = separateBlocks();
  const uniqueFields = [
    ...new Map(spanReturned.map((f) => [f.trim(), f])).values(),
  ];

  return uniqueFields;
};
