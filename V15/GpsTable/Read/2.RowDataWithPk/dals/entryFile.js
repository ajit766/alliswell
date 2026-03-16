import { StartFunc as StartFuncFromReadFromFile } from '../KFs/readFromFile.js';

let GetFunc = async ({ inId }) => {
    let LocalFromLowDb = await StartFuncFromReadFromFile({ inId });

    return LocalFromLowDb;
};

export {
    GetFunc
};