import {
    postDefaultFunc as postDefaultFuncFromDal
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inColumnName }) => {
    return await postDefaultFuncFromDal({ inColumnName });
};

export {
    postDefaultFunc
};