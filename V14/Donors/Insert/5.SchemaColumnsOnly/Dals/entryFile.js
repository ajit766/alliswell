import { StartFunc as StartFuncFromInsertToFile } from '../KFs/insertToFile.js';

let postDefaultFunc = async ({}) => {
    let LocalFromLowDb = await StartFuncFromInsertToFile({});

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};