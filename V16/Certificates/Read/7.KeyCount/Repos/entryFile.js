import {
    getDefaultFunc as getDefaultFuncFromDal
} from '../Dals/entryFile.js';

let getDefaultFunc = async ({ inColumnName }) => {
    return await getDefaultFuncFromDal({ inColumnName });
};

export {
    getDefaultFunc
};