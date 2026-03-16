import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({LocalCoumnSecret}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({LocalCoumnSecret});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};