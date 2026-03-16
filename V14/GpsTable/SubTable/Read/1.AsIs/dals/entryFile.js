import { StartFunc as StartFuncFromReadFromFile } from '../KFs/readFromFile.js';

let GetFunc = async ({ inRowIndex, inKeyName }) => {
    let LocalFromLowDb = await StartFuncFromReadFromFile({ inRowIndex, inKeyName });

    return LocalFromLowDb;
};

export {
    GetFunc
};