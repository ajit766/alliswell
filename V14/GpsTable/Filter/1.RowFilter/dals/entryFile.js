import { StartFunc as StartFuncFromReadFromFile } from '../KFs/readFromFile.js';

let GetFunc = async ({ inKey, inValue }) => {
    let LocalFromLowDb = await StartFuncFromReadFromFile({ inKey, inValue });

    return LocalFromLowDb;
};

export {
    GetFunc
};