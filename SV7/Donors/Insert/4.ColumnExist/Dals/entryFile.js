import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({LocalCoumnDonorName,LocalCoumnDonorMobile}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({LocalCoumnDonorName,LocalCoumnDonorMobile});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};