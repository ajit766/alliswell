import { StartFunc as StartFuncFromDeleteFromFile } from '../KFs/deleteFromFile.js';

let postDefaultFunc = async ({ inKey, inRowPk, inKeyName }) => {
    let LocalFromLowDb = await StartFuncFromDeleteFromFile({ inKey, inRowPk, inKeyName });

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};