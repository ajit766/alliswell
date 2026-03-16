import {
    GetFunc as GetFuncDal
} from '../dals/entryFile.js';

let GetFunc = async ({ inKey, inValue }) => {
    return await GetFuncDal({ inKey, inValue });
};

export {
    GetFunc
};