import { StartFunc as StartFuncFromReadFromFile } from '../KFs/returnSchema.js';

let GetFunc = async () => {
    let LocalFromLowDb = await StartFuncFromReadFromFile();

    return LocalFromLowDb;
};

export {
    GetFunc
};