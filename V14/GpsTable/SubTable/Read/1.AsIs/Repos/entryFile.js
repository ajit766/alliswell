import {
    GetFunc as GetFuncDal
} from '../dals/entryFile.js';

let GetFunc = async ({ inRowIndex, inKeyName }) => {
    return await GetFuncDal({ inRowIndex, inKeyName });
};

export {
    GetFunc
};