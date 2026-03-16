import { StartFunc as StartFuncFromDeleteFromFile } from '../KFs/deleteFromFile.js';

let postDefaultFunc = async ({ inKey }) => {
    let LocalFromLowDb = await StartFuncFromDeleteFromFile({ inKey });

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};