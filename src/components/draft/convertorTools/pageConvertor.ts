const PAGE_HEIGHT = 1120;
const PAGE_WIDTH = 968;
const PAGE_MARGIN = 80;

type pageWiseBlockRecordTypes = {
  pageCount: number;
  pageBlocks: any[];
};

export const pageConvertor = (blocks: any) => {
  if (!blocks)
    return {
      time: "",
      blocks: [],
      date: "",
    };

  let totalBlocksHeight = 0;
  let getNumberOfPages = 0;
  let eachPage = getNumberOfPages; 
  let pageWiseBlockRecord: pageWiseBlockRecordTypes = {
    pageCount: 0,
    pageBlocks: [],
  };
  let oldBlocksHeight = 0;
  const totalBlocksInEditor = document.getElementsByClassName("ce-block");
  for (
    let eachBlockIndex = 0;
    eachBlockIndex < totalBlocksInEditor.length;
    eachBlockIndex++
  ) {
    totalBlocksHeight += totalBlocksInEditor[eachBlockIndex].offsetHeight;
  }

  getNumberOfPages = Math.ceil(totalBlocksHeight / PAGE_HEIGHT);
  eachPage = getNumberOfPages;
  pageWiseBlockRecord = {
    pageCount: getNumberOfPages - eachPage,
    pageBlocks: [],
  };

  let recordArrays = [];
  let currentPage = 0;

  for (
    let eachNodeIndex = 0;
    eachNodeIndex < totalBlocksInEditor?.length;
    eachNodeIndex++
  ) {
    const currentBlockHeight = totalBlocksInEditor[eachNodeIndex].offsetHeight;

    if (oldBlocksHeight + currentBlockHeight > PAGE_HEIGHT) {
      eachPage -= 1;
      oldBlocksHeight = 0;

      currentPage = getNumberOfPages - eachPage + 1;

      const existingRecordIndex = recordArrays.findIndex(
        (r: any) => r.pageCount === currentPage
      );

      if (existingRecordIndex !== -1) {
        recordArrays[existingRecordIndex].pageBlocks.push(
          blocks.blocks?.[eachNodeIndex]
        );
      } else {
        recordArrays.push({
          pageCount: currentPage,
          pageBlocks: [blocks.blocks?.[eachNodeIndex]],
        });
      }

      oldBlocksHeight += currentBlockHeight;
      continue;
    } else {
      currentPage = getNumberOfPages - eachPage + 1;
      const existingRecordIndex = recordArrays.findIndex(
        (r: any) => r.pageCount === currentPage
      );

      if (existingRecordIndex !== -1) {
        recordArrays[existingRecordIndex].pageBlocks.push(
          blocks.blocks?.[eachNodeIndex]
        );
      } else {
        recordArrays.push({
          pageCount: currentPage,
          pageBlocks: [blocks.blocks?.[eachNodeIndex]],
        });
      }

      oldBlocksHeight += currentBlockHeight;
    }
  }

  return recordArrays;
};
