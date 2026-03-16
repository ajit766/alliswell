import {
    GetFunc as GetFuncDal
} from '../dals/entryFile.js';

let GetFunc = async ({ inId }) => {
    return await GetFuncDal({ inId });
};

export {
    GetFunc
};