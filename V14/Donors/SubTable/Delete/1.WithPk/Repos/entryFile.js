import {
    postDefaultFunc as postDefaultFuncFromDal,
} from '../Dals/entryFile.js';

let postDefaultFunc = async ({ inKey, inRowPk, inKeyName }) => {
    return await postDefaultFuncFromDal({ inKey, inRowPk, inKeyName });
};

export {
    postDefaultFunc
};