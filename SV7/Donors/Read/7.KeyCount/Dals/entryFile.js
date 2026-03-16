import { StartFunc as StartFuncFromReadSelColumns } from '../KFs/readSelColumns.js';

let getDefaultFunc = async ({ inColumnName }) => {
    let LocalFromLowDb = await StartFuncFromReadSelColumns({ inColumnName });

    return LocalFromLowDb;
};

export {
    getDefaultFunc
};