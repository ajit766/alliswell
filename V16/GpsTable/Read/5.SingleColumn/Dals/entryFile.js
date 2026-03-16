import { StartFunc as StartFuncFromReadSelColumns } from '../KFs/readSelColumns.js';

let postDefaultFunc = async ({ inColumnName }) => {
    let LocalFromLowDb = await StartFuncFromReadSelColumns({ inColumnName });

    return LocalFromLowDb;
};

export {
    postDefaultFunc
};