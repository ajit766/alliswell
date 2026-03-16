import { StartFunc as StartFuncFromReadSelColumns } from '../KFs/readSelColumns.js';

let postDefaultFunc = async ({ inRequestBody }) => {
    let LocalFromLowDb = await StartFuncFromReadSelColumns({ inRequestBody });

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};